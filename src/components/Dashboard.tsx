"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Exam = { id:string; title:string; description:string|null; duration_minutes:number; };
type Question = { id:string; prompt:string; options:string[]; };
export default function Dashboard({email,name,role}:{email:string;name:string;role:string}) {
  const [tab,setTab]=useState("home"), [exams,setExams]=useState<Exam[]>([]), [questions,setQuestions]=useState<Question[]>([]);
  const [selected,setSelected]=useState<Exam|null>(null), [answers,setAnswers]=useState<Record<string,number>>({});
  const [notice,setNotice]=useState("");
  const supabase=createClient();
  useEffect(()=>{ void load(); },[]);
  async function load(){
    const {data,error}=await supabase.from("exams").select("id,title,description,duration_minutes").eq("published",true).order("created_at",{ascending:false});
    if(error) setNotice(error.message); else setExams(data??[]);
  }
  async function openExam(exam:Exam){
    const {data,error}=await supabase.from("questions").select("id,prompt,options").eq("exam_id",exam.id).order("position");
    if(error){setNotice(error.message);return;} setSelected(exam);setQuestions(data??[]);setAnswers({});setTab("taking");
  }
  async function submitExam(){
    if(!selected)return;
    const {data,error}=await supabase.rpc("submit_exam",{p_exam_id:selected.id,p_answers:answers});
    if(error){setNotice("Sınav sonucu kaydedilemedi: "+error.message);return;}
    const result=data?.[0];
    if(!result){setNotice("Sınav sonucu alınamadı.");return;}
    const {correct_count:correct,wrong_count:wrong,blank_count:blank,net_score:net}=result;
    setNotice(`Sınav tamamlandı · Doğru ${correct} · Yanlış ${wrong} · Boş ${blank} · Net ${Number(net).toFixed(2)}`);
    setSelected(null);setTab("results");
  }
  async function logout(){await supabase.auth.signOut();location.reload();}
  return <main className="dashboard">
    <header className="topbar"><div className="brand"><span className="brand-mark">P</span><span>PAEM10 <b>AKADEMİ</b></span></div><button className="logout" onClick={logout}>Çıkış</button></header>
    <div className="welcome"><div><p className="eyebrow">ADAY PANELİ</p><h1>Merhaba, {name} 👋</h1><p>{email}</p></div><span className="role">{role==="admin"?"YÖNETİCİ":"ÖĞRENCİ"}</span></div>
    <nav className="nav">{[["home","Genel bakış"],["exams","Denemeler"],["results","Sonuçlar"],...(role==="admin"?[["admin","Yönetim"]]:[])].map(([id,label])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}</button>)}</nav>
    {notice&&<div className="notice">{notice}<button onClick={()=>setNotice("")}>Kapat</button></div>}
    {tab==="home"&&<section><div className="welcome-card"><p className="eyebrow">HEDEFİNE ODAKLAN</p><h2>Her gün biraz daha ileri.</h2><p>Denemelerini çöz, yanlışlarını incele ve gelişimini takip et.</p><button className="primary" onClick={()=>setTab("exams")}>Denemeleri gör →</button></div><div className="stat-grid"><div className="stat"><small>Yayınlanan deneme</small><strong>{exams.length}</strong></div><div className="stat"><small>Hesap türü</small><strong>{role==="admin"?"Yönetici":"Öğrenci"}</strong></div></div></section>}
    {tab==="exams"&&<section><h2>Deneme sınavları</h2><div className="exam-grid">{exams.map(e=><article className="exam" key={e.id}><span className="pill">DENEME</span><h3>{e.title}</h3><p>{e.description}</p><small>⏱ {e.duration_minutes} dakika</small><button className="primary full" onClick={()=>openExam(e)}>Sınava başla</button></article>)}</div>{!exams.length&&<p className="muted">Henüz yayınlanmış sınav yok.</p>}</section>}
    {tab==="taking"&&selected&&<section className="exam"><button className="back" onClick={()=>setTab("exams")}>← Denemelere dön</button><h2>{selected.title}</h2>{questions.map((q,i)=><article className="question" key={q.id}><b>{i+1}. {q.prompt}</b>{q.options.map((o,j)=><label className="answer" key={j}><input type="radio" name={q.id} checked={answers[q.id]===j} onChange={()=>setAnswers({...answers,[q.id]:j})}/>{o}</label>)}</article>)}<button className="primary" onClick={submitExam}>Sınavı bitir ve sonucu kaydet</button></section>}
    {tab==="results"&&<section><h2>Sonuçlarım</h2><p className="muted">Tamamlanan denemelerin kayıtları.</p><Results/></section>}
    {tab==="admin"&&role==="admin"&&<section><h2>Yönetim paneli</h2><p className="muted">Sınav ve soru yönetimi bu başlangıç sürümünde veritabanı politikalarıyla korunur. Yönetici rolü yalnızca güvenilir SQL/işletim adımıyla atanmalıdır.</p><p>Yeni sınav ekleme ekranı sonraki geliştirme adımında eklenecek.</p></section>}
  </main>;
}
function Results(){
 const [rows,setRows]=useState<any[]>([]);
 useEffect(()=>{const s=createClient();s.from("attempts").select("id,correct_count,wrong_count,blank_count,net_score,created_at,exams(title)").order("created_at",{ascending:false}).then(({data})=>setRows(data??[]));},[]);
 return <div className="result-list">{rows.map(r=><article className="exam" key={r.id}><b>{r.exams?.title??"Deneme"}</b><p>Doğru: {r.correct_count} · Yanlış: {r.wrong_count} · Boş: {r.blank_count}</p><strong>Net: {Number(r.net_score).toFixed(2)}</strong><small>{new Date(r.created_at).toLocaleString("tr-TR")}</small></article>)}{!rows.length&&<p className="muted">Henüz sonuç kaydı bulunmuyor.</p>}</div>;
}