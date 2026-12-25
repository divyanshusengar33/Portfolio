'use client';

import Image from 'next/image';
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Github, Linkedin, Mail, Menu, X, MoveUpRight } from 'lucide-react';
import { motion, useScroll, useTransform } from 'framer-motion';

const NeuralScene = dynamic(() => import('./NeuralScene'), { ssr: false, loading: () => <div className="scene-loading">GENERATING NEURAL FIELD<span>•••</span></div> });
const BrainScene = dynamic(() => import('./BrainScene'), { ssr: false, loading: () => <div className="scene-loading">MAPPING CONNECTIONS<span>•••</span></div> });
const GlobalParticleField = dynamic(() => import('./GlobalParticleField'), { ssr: false });

const projects = [
  { id: '01', type: 'MACHINE LEARNING', name: 'CREDIT RISK\nASSESSMENT', desc: 'An explainable credit-risk assessment workflow using machine learning and SHAP to make model decisions easier to understand.', stack: 'PYTHON · SCIKIT-LEARN · SHAP', github: '#', live: '#' },
  { id: '02', type: 'PREDICTIVE ANALYTICS', name: 'STUDENT\nPERFORMANCE', desc: 'A student performance prediction model built with Ridge Regression, Pandas and Scikit-learn. Achieved an R² score of 0.89.', stack: 'PYTHON · PANDAS · SCIKIT-LEARN', github: 'https://github.com/divyanshusengar33/student-stress-prediction', live: '#' },
  { id: '03', type: 'AI / LOGISTICS', name: 'KIRANAPOOL', desc: 'An AI-powered shared last-mile delivery optimization platform designed to make local delivery more efficient.', stack: 'AI · OPTIMIZATION · WEB', github: 'https://github.com/divyanshusengar33/Kiranapool', live: 'https://kiranapool-sigma.vercel.app/login' },
  { id: '04', type: 'PREDICTION SYSTEM', name: 'DELIVERY ETA\nPREDICTION', desc: 'A predictive application focused on estimating delivery times and presenting results through a web interface.', stack: 'MACHINE LEARNING · PYTHON', github: '#', live: 'https://delivery-time-eta-prediction.vercel.app/' },
];

const skills = [
  { group: 'PROGRAMMING LANGUAGES', items: ['Python', 'C++', 'C', 'SQL'] },
  { group: 'DATA & MACHINE LEARNING', items: ['Pandas', 'NumPy', 'Scikit-learn', 'Feature Engineering', 'SHAP'] },
  { group: 'FRAMEWORKS', items: ['FastAPI', 'React', 'Next.js'] },
  { group: 'DATABASES', items: ['PostgreSQL', 'MongoDB', 'Supabase'] },
  { group: 'TOOLS & PLATFORMS', items: ['Git', 'GitHub', 'VS Code', 'Docker', 'Vercel', 'Render'] },
];

const skillNotes: Record<string, string> = {
  Python: 'Primary language for machine learning, data analysis and backend development.',
  'C++': 'Programming fundamentals, problem-solving and data structures.',
  C: 'Core programming concepts and procedural problem-solving.',
  SQL: 'Querying, filtering and working with structured relational data.',
  Pandas: 'Data cleaning, transformation and exploratory analysis.',
  NumPy: 'Numerical computing and array-based data operations.',
  'Scikit-learn': 'Building, training and evaluating machine learning models.',
  'Feature Engineering': 'Preparing meaningful input features for predictive models.',
  SHAP: 'Explaining model predictions and feature contributions.',
  FastAPI: 'Building Python APIs for model and application backends.',
  React: 'Creating reusable, component-based user interfaces.',
  'Next.js': 'Building full-stack React applications and web experiences.',
  PostgreSQL: 'Relational database design, SQL queries and persistent storage.',
  MongoDB: 'Working with document-oriented NoSQL data.',
  Supabase: 'Backend services including PostgreSQL, authentication and storage.',
  Git: 'Version control for tracking and managing code changes.',
  GitHub: 'Hosting repositories and collaborating through Git workflows.',
  'VS Code': 'Development environment for building and debugging projects.',
  Docker: 'Packaging applications and dependencies into containers.',
  Vercel: 'Deploying and hosting web applications.',
  Render: 'Deploying web services and application backends.',
};

export default function Portfolio() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [activeSkill, setActiveSkill] = useState('Python');
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [terminalInput, setTerminalInput] = useState('');
  const [terminalOutput, setTerminalOutput] = useState('Type “help” to explore this portfolio.');
  const { scrollYProgress } = useScroll();
  const progress = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMenuOpen(false); setTerminalOpen(false); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const runCommand = () => {
    const cmd = terminalInput.trim().toLowerCase();
    const commands: Record<string, string> = {
      help: 'Available commands: about, projects, skills, contact, github, clear',
      about: 'Divyanshu Sengar — B.Tech Computer Science student specializing in AI & ML.',
      projects: 'Featured work: Credit Risk Assessment, Student Performance Predictor, Kiranapool, Delivery ETA Prediction.',
      skills: 'Python · Machine Learning · Scikit-learn · Pandas · FastAPI · React · Next.js',
      contact: 'Email: divyanshusengar26@gmail.com · LinkedIn: linkedin.com/in/divyanshusengar33',
      github: 'github.com/divyanshusengar33',
      clear: '',
    };
    setTerminalOutput(commands[cmd] ?? `Command not found: ${cmd}. Type “help” for available commands.`);
    setTerminalInput('');
  };

  const filters = ['ALL', 'AI / ML', 'PREDICTION', 'PLATFORM'];
  const filteredProjects = projects.filter(p => activeFilter === 'ALL' || (activeFilter === 'AI / ML' && /MACHINE|AI/.test(p.type)) || (activeFilter === 'PREDICTION' && /PREDICTION|ANALYTICS/.test(p.type)) || (activeFilter === 'PLATFORM' && /LOGISTICS/.test(p.type)));

  return <main>
    <GlobalParticleField />
    <motion.div className="scroll-progress" style={{ width: progress }} />
    <header className="topbar">
      <a className="brand" href="#home">DIVYANSHU<span>.</span>SYS</a>
      <nav className="desktop-nav">
        <a href="#about">ABOUT</a><a href="#core">AI CORE</a><a href="#projects">PROJECTS</a><a href="#stack">STACK</a><a href="#contact">CONTACT</a>
      </nav>
      <a className="github-button" href="https://github.com/divyanshusengar33" target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={15}/></a>
      <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
    </header>
    {menuOpen && <div className="mobile-nav">{['about','core','projects','stack','contact'].map(x => <a key={x} href={`#${x}`} onClick={() => setMenuOpen(false)}>{x.toUpperCase()}</a>)}</div>}

    <section className="hero section-grid" id="home">
      <div className="hero-copy">
        <div className="eyebrow"><span className="status-dot"/> GHAZIABAD, INDIA — OPEN TO OPPORTUNITIES</div>
        <p className="hero-kicker">AI / ML DEVELOPER · SOFTWARE ENGINEER</p>
        <h1>DIVYANSHU<br/><span>SENGAR</span><i>.</i></h1>
        <p className="hero-description">I build <strong>intelligent systems</strong>, explore machine learning, and turn ideas into useful software.</p>
        <div className="hero-actions"><a className="button button-orange" href="#projects">EXPLORE MY WORK <ArrowDownRight size={17}/></a><a className="button button-outline" href="#contact">LET’S CONNECT <MoveUpRight size={15}/></a></div>
        <div className="hero-meta"><span>01 / INTRODUCTION</span><span>SCROLL TO EXPLORE ↓</span></div>
      </div>
      <div className="hero-visual">
        <div className="visual-label label-top">VISUAL SYSTEM / 001 · LIVE 3D</div>
        <div className="portrait-frame"><div className="portrait-glow"/><Image src="/divyanshu.webp" alt="Portrait of Divyanshu Sengar" fill priority sizes="(max-width: 800px) 80vw, 40vw" className="portrait-image"/><div className="portrait-tag">DS — AI / ML<br/>ENGINEER IN PROGRESS</div></div>
        <div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/>
        <div className="hero-scene"><NeuralScene compact/></div>
        <div className="hero-scene-hint">MOVE CURSOR · DRAG TO ORBIT</div>
        <div className="visual-label label-bottom">PYTHON · ML · SYSTEMS</div>
        <div className="crosshair crosshair-a">+</div><div className="crosshair crosshair-b">+</div>
      </div>
      <div className="hero-side-note">DESIGNING / BUILDING / LEARNING</div>
    </section>

    <div className="ticker"><div className="ticker-track">ARTIFICIAL INTELLIGENCE ✳ MACHINE LEARNING ✳ SOFTWARE ENGINEERING ✳ DATA-DRIVEN SYSTEMS ✳ BUILD IN PUBLIC ✳&nbsp;</div></div>

    <section className="about section-pad" id="about">
      <div className="section-heading"><span className="section-number">02</span><h2>ABOUT<span> ME.</span></h2><span className="heading-rule"/></div>
      <div className="about-layout">
        <div className="about-lead"><p className="large-statement">CURIOUS BY NATURE.<br/>BUILDER BY <span>CHOICE.</span></p><p className="muted-statement">I’m a Computer Science student specializing in Artificial Intelligence and Machine Learning, interested in building practical technology that solves real problems.</p></div>
        <div className="about-detail"><span className="micro-label">A LITTLE CONTEXT / 2026</span><p>My work sits around machine learning, predictive analytics and software development. I enjoy understanding how systems work, experimenting with ideas, and turning what I learn into projects.</p><p>Currently pursuing my B.Tech in Computer Science at Dr. A.P.J. Abdul Kalam Technical University, expected 2029.</p><a className="text-link" href="https://www.linkedin.com/in/divyanshusengar33" target="_blank" rel="noreferrer">MORE ON LINKEDIN <ArrowUpRight size={15}/></a></div>
      </div>
      <div className="stats-row"><div><strong>2029</strong><span>EXPECTED GRADUATION</span></div><div><strong>04</strong><span>FEATURED PROJECTS</span></div><div><strong>AI/ML</strong><span>PRIMARY FOCUS</span></div><div><strong>INDIA</strong><span>BASED IN</span></div></div>
    </section>

    <section className="core-section section-pad" id="core">
      <div className="section-heading"><span className="section-number">03</span><h2>THE NEURAL<span> CORE.</span></h2><span className="heading-rule"/></div>
      <div className="core-intro"><p className="large-statement">A NETWORK OF<br/><span>CONNECTED IDEAS.</span></p><p>Move around the scene to explore the living network. This visual is an artistic representation of the connected systems and ideas that inspire my work.</p></div>
      <div className="network-panel"><div className="panel-top"><span>LIVE FIELD / NEURAL NETWORK</span><span><i className="status-dot"/> INTERACTIVE 3D</span></div><NeuralScene/><div className="network-hint">DRAG TO ROTATE · SCROLL TO ZOOM · SEND A PULSE</div><div className="network-coordinates">WEBGL / R3F<br/>LIVE PARTICLES<br/>POINTER REACTIVE</div></div>
    </section>

    <section className="brain-section section-pad">
      <div className="section-heading"><span className="section-number">04</span><h2>HOW I <span>THINK.</span></h2><span className="heading-rule"/></div>
      <div className="brain-layout"><div><span className="micro-label">THE LEARNING MAP / 005</span><p className="large-statement">FOLLOW THE<br/><span>CONNECTIONS.</span></p><p className="body-copy">My interests are connected. Select a field to see the tools and ideas I’m exploring within it.</p><div className="brain-tabs">{['Machine Learning','Data Science','Predictive Analytics','AI Systems'].map((x,i)=><button key={x} className="brain-tab" onClick={()=>document.getElementById(`brain-info-${i}`)?.scrollIntoView({behavior:'smooth',block:'nearest'})}>{String(i+1).padStart(2,'0')} / {x}<ArrowUpRight size={14}/></button>)}</div></div><div className="brain-visual"><div className="brain-scene"><BrainScene/></div><div className="brain-caption">INTERACTIVE 3D KNOWLEDGE NETWORK / DRAG TO ROTATE</div></div></div>
      <div className="brain-info-grid">{['Machine Learning','Data Science','Predictive Analytics','AI Systems'].map((x,i)=><div id={`brain-info-${i}`} key={x}><span>0{i+1}</span><strong>{x}</strong><p>{['Models, training, evaluation and explainability.','Working with data, patterns and meaningful insights.','Using historical information to estimate future outcomes.','Combining models, APIs and software into useful applications.'][i]}</p></div>)}</div>
    </section>

    <section className="projects-section section-pad" id="projects">
      <div className="section-heading"><span className="section-number">05</span><h2>BUILT<span> THINGS.</span></h2><span className="heading-rule"/></div>
      <div className="projects-top"><p>SELECTED EXPERIMENTS, PROJECTS<br/>AND THINGS MADE TO WORK.</p><div className="filter-tabs">{filters.map(f=><button key={f} className={activeFilter===f?'active':''} onClick={()=>setActiveFilter(f)}>{f}</button>)}</div></div>
      <div className="project-grid">{filteredProjects.map((p,i)=><article className={`project-card project-card-${i%2}`} key={p.id}><div className="project-card-top"><span>{p.id} / {p.type}</span><span className="project-mark">↗</span></div><div className="project-art"><div className="art-orbit art-orbit-a"/><div className="art-orbit art-orbit-b"/><div className="art-core">{p.id}</div><div className="art-cross">✳</div></div><h3>{p.name.split('\n').map((line)=><span key={line}>{line}</span>)}</h3><p>{p.desc}</p><div className="project-stack">{p.stack}</div><div className="project-links">{p.github!=='#'&&<a href={p.github} target="_blank" rel="noreferrer">GITHUB <ArrowUpRight size={14}/></a>}{p.live!=='#'&&<a href={p.live} target="_blank" rel="noreferrer">LIVE DEMO <ArrowUpRight size={14}/></a>}</div></article>)}</div>
    </section>

    <section className="stack-section section-pad" id="stack">
      <div className="section-heading"><span className="section-number">06</span><h2>TOOLS OF THE<span> TRADE.</span></h2><span className="heading-rule"/></div>
      <div className="stack-layout"><div className="stack-lead"><p className="large-statement">THE RIGHT TOOL<br/>FOR THE <span>PROBLEM.</span></p><p className="body-copy">A focused toolkit for exploring data, building predictive models and shipping useful applications.</p><div className="skill-detail" aria-live="polite"><span>SELECTED SKILL / {activeSkill.toUpperCase()}</span><p>{skillNotes[activeSkill]}</p></div></div><div className="skill-groups">{skills.map((s,i)=><div className="skill-group" key={s.group}><span className="skill-index">0{i+1}</span><div><h3>{s.group}</h3><div className="skill-pills">{s.items.map(item=><button type="button" key={item} className={activeSkill===item?'active':''} aria-pressed={activeSkill===item} onClick={()=>setActiveSkill(item)}>{item}<ArrowUpRight size={11}/></button>)}</div></div></div>)}</div></div>
    </section>

    <section className="journey-section section-pad" id="journey">
      <div className="section-heading"><span className="section-number">07</span><h2>THE <span>JOURNEY.</span></h2><span className="heading-rule"/></div>
      <div className="journey-list"><div className="journey-item"><span>2029 / TARGET</span><h3>B.Tech — Computer Science</h3><p>Dr. A.P.J. Abdul Kalam Technical University · Expected graduation 2029.</p></div><div className="journey-item"><span>2026 / HACKATHONS</span><h3>Building with teams</h3><p>Participated in hackathon experiences including Adobe University Hackathon, NIT Delhi Hackathon and Smart India Hackathon at DTU.</p></div><div className="journey-item"><span>2026 / RECOGNITION</span><h3>KCC Hackathon</h3><p>Presentation shortlisted among the top 200 submissions from 4,500+ entries.</p></div></div>
    </section>

    <section className="contact-section section-pad" id="contact">
      <div className="section-heading"><span className="section-number">08</span><h2>YOUR <span>MOVE.</span></h2><span className="heading-rule"/></div>
      <h3>LET’S BUILD<br/><span>SOMETHING</span><br/>MEANINGFUL<i>.</i></h3>
      <p className="contact-sub">Have an idea, opportunity or interesting problem? Let's connect.</p>
      <div className="contact-grid"><a href="https://github.com/divyanshusengar33" target="_blank" rel="noreferrer"><span>GITHUB</span><strong>github.com/divyanshusengar33</strong><ArrowUpRight/></a><a href="https://www.linkedin.com/in/divyanshusengar33" target="_blank" rel="noreferrer"><span>LINKEDIN</span><strong>divyanshusengar33</strong><ArrowUpRight/></a><a className="contact-highlight" href="mailto:divyanshusengar26@gmail.com"><span>EMAIL</span><strong>divyanshusengar26@gmail.com</strong><Mail/></a></div>
    </section>

    <footer><a className="brand" href="#home">DIVYANSHU<span>.</span>SYS</a><span>DESIGNED TO EXPLORE. BUILT TO LEARN.</span><span>© 2026 DIVYANSHU SENGAR</span></footer>
    <button className="terminal-launch" onClick={()=>setTerminalOpen(!terminalOpen)}><span>⌘</span> TERMINAL</button>
    {terminalOpen && <div className="terminal-window"><div className="terminal-head"><span>DIVYANSHU.SYS / TERMINAL</span><button onClick={()=>setTerminalOpen(false)}><X size={16}/></button></div><p>{terminalOutput}</p><div className="terminal-input"><span>guest@divyanshu:~$</span><input value={terminalInput} onChange={e=>setTerminalInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&runCommand()} placeholder="type a command..." autoFocus/></div></div>}
  </main>;
}
