import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { User, Exam, Attempt } from './models.js';
import { protect, adminOnly } from './auth.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
const errors = (req,res,next) => {
  const e = validationResult(req);
  if (!e.isEmpty()) return res.status(400).json({ errors: e.array() });
  next();
};

app.get('/api/health', (_,res) => res.json({ status: 'ok', service: 'Cloud Exam API' }));

app.post('/api/auth/register',
  body('name').trim().isLength({min:2,max:80}),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({min:8}), errors,
  async (req,res) => {
    try {
      const {name,email,password}=req.body;
      if (await User.findOne({email})) return res.status(409).json({message:'Email already registered'});
      const user=await User.create({name,email,passwordHash:await bcrypt.hash(password,12)});
      const token=jwt.sign({id:user.id},process.env.JWT_SECRET,{expiresIn:'8h'});
      res.status(201).json({token,user:{id:user.id,name,email,role:user.role}});
    } catch { res.status(500).json({message:'Could not register user'}); }
  });

app.post('/api/auth/login',
  body('email').isEmail().normalizeEmail(), body('password').notEmpty(), errors,
  async (req,res) => {
    const user=await User.findOne({email:req.body.email});
    if (!user || !(await bcrypt.compare(req.body.password,user.passwordHash)))
      return res.status(401).json({message:'Invalid email or password'});
    const token=jwt.sign({id:user.id},process.env.JWT_SECRET,{expiresIn:'8h'});
    res.json({token,user:{id:user.id,name:user.name,email:user.email,role:user.role}});
  });

app.get('/api/auth/me',protect,(req,res)=>res.json({user:req.user}));

app.get('/api/exams',protect,async(req,res)=>{
  const exams=await Exam.find({published:true}).select('-questions.correctOption');
  res.json({exams});
});
app.post('/api/exams',protect,adminOnly,
  body('title').trim().notEmpty(), body('durationMinutes').isInt({min:1}),
  body('questions').isArray({min:1}), errors,
  async(req,res)=>{
    const questions=req.body.questions;
    if (questions.some(q=>!q.text || !Array.isArray(q.options) || q.options.length<2 ||
      !Number.isInteger(q.correctOption) || q.correctOption<0 || q.correctOption>=q.options.length))
      return res.status(400).json({message:'Each question needs text, 2+ options and a valid correctOption index'});
    const exam=await Exam.create({...req.body,createdBy:req.user.id});
    res.status(201).json({exam});
  });

app.get('/api/exams/:id',protect,async(req,res)=>{
  const exam=await Exam.findById(req.params.id).select('-questions.correctOption');
  if(!exam || !exam.published) return res.status(404).json({message:'Exam not found'});
  res.json({exam});
});

app.post('/api/exams/:id/start',protect,async(req,res)=>{
  const exam=await Exam.findById(req.params.id);
  if(!exam || !exam.published) return res.status(404).json({message:'Exam not found'});
  const now=new Date();
  if(exam.startsAt && now<exam.startsAt) return res.status(403).json({message:'Exam has not started'});
  if(exam.endsAt && now>exam.endsAt) return res.status(403).json({message:'Exam has ended'});
  let attempt=await Attempt.findOne({exam:exam.id,student:req.user.id});
  if(attempt?.status==='submitted') return res.status(409).json({message:'Exam already submitted'});
  if(!attempt) attempt=await Attempt.create({exam:exam.id,student:req.user.id,totalMarks:exam.questions.reduce((s,q)=>s+q.marks,0)});
  res.json({attempt,exam:{_id:exam.id,title:exam.title,durationMinutes:exam.durationMinutes,questions:exam.questions.map(q=>({_id:q.id,text:q.text,options:q.options,marks:q.marks}))}});
});

app.put('/api/attempts/:id/answer',protect,async(req,res)=>{
  const {questionId,selectedOption}=req.body;
  if(!Number.isInteger(selectedOption) || selectedOption<0) return res.status(400).json({message:'Invalid option'});
  const attempt=await Attempt.findOne({_id:req.params.id,student:req.user.id,status:'in_progress'});
  if(!attempt) return res.status(404).json({message:'Active attempt not found'});
  const exam=await Exam.findById(attempt.exam);
  const q=exam?.questions.id(questionId);
  if(!q || selectedOption>=q.options.length) return res.status(400).json({message:'Invalid question or option'});
  const existing=attempt.answers.find(a=>a.questionId.toString()===questionId);
  if(existing) existing.selectedOption=selectedOption;
  else attempt.answers.push({questionId,selectedOption});
  await attempt.save();
  res.json({message:'Answer saved'});
});

app.post('/api/attempts/:id/submit',protect,async(req,res)=>{
  const attempt=await Attempt.findOne({_id:req.params.id,student:req.user.id,status:'in_progress'});
  if(!attempt) return res.status(404).json({message:'Active attempt not found'});
  const exam=await Exam.findById(attempt.exam);
  let score=0;
  for(const q of exam.questions){
    const a=attempt.answers.find(x=>x.questionId.toString()===q.id);
    if(a && a.selectedOption===q.correctOption) score+=q.marks;
  }
  attempt.score=score; attempt.totalMarks=exam.questions.reduce((s,q)=>s+q.marks,0);
  attempt.status='submitted'; attempt.submittedAt=new Date();
  await attempt.save();
  res.json({result:{score:attempt.score,totalMarks:attempt.totalMarks,submittedAt:attempt.submittedAt}});
});

app.get('/api/results/me',protect,async(req,res)=>{
  const attempts=await Attempt.find({student:req.user.id,status:'submitted'}).populate('exam','title');
  res.json({results:attempts});
});
app.get('/api/admin/results',protect,adminOnly,async(req,res)=>{
  const attempts=await Attempt.find({status:'submitted'}).populate('exam','title').populate('student','name email').sort({submittedAt:-1});
  res.json({results:attempts});
});

const port=process.env.PORT||5000;
mongoose.connect(process.env.MONGO_URI).then(()=>app.listen(port,()=>console.log(`API running on ${port}`)))
  .catch(err=>{console.error('MongoDB connection failed:',err.message);process.exit(1);});
