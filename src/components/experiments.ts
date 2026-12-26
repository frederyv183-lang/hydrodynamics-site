export type Control = [string,number,number,number,number];
type Point = [number,number];
type Pen = ReturnType<typeof tools>;
export type Experiment = {
  title:string;
  controls:Control[];
  math:string;
  note:string;
  calculate:(a:number,b:number,c:number)=> {
    results:Record<string,string>;
    paint:(pen:Pen,t:number)=>void;
  };
};
const blue="#72d8ff", gold="#ffbb65", mint="#49ebc1", white="#e3f2ff";
const {sin,cos,PI,exp,sqrt,abs}=Math;
const tau=2*PI;
const fmt=(x:number,unit="")=>x.toLocaleString("ru-RU",{maximumSignificantDigits:4})+" "+unit;
const wrap=(x:number)=>x-Math.floor(x);
const seq=(n:number,fn:(v:number)=>Point)=>Array.from({length:n+1},(_,i)=>fn(i/n));
const bell=(v:number)=>exp(-v*v/2);

export function tools(g:CanvasRenderingContext2D){
  function line(points:Point[],color=blue,width=2){
    g.beginPath();
    points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function dot(x:number,y:number,r=3,color=mint){
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill();
  }
  function label(x:number,y:number,text:string,color=white){
    g.fillStyle=color;g.font="500 17px system-ui";g.fillText(text,x,y);
  }
  function box(x:number,y:number,w:number,h:number,color:string){
    g.fillStyle=color;g.fillRect(x,y,w,h);
  }
  function arrow(x:number,y:number,dx:number,dy:number,color=gold){
    const l=Math.hypot(dx,dy);
    if(l<1)return;
    const u=dx/l*8,v=dy/l*8;
    line([[x,y],[x+dx,y+dy]],color,3);
    line([[x+dx-u-v/2,y+dy-v+u/2],[x+dx,y+dy],[x+dx-u+v/2,y+dy-v-u/2]],color,3);
  }
  function plot(fn:(v:number)=>number,color=mint,width=3){
    line(seq(220,x=>[40+600*x,fn(x)]),color,width);
  }
  return {line,dot,label,box,arrow,plot};
}

function channel(p:Pen,t:number,speed:number,r:number,profile:(y:number)=>number,noise=0){
  for(const sign of [-1,1])p.line([[0,150+sign*r],[680,150+sign*r]],blue,4);
  for(let i=0;i<180;i++){
    const y=wrap(i*.618)*1.92-.96;
    const rate=profile(y);
    const x=680*wrap(i*.377+t*speed*rate/680);
    const h=150+r*(y+noise*(1-abs(y))*.35*sin(x*.05+i+t*4));
    p.line([[x-4-10*rate,h],[x,h]],rate>.7?mint:blue,2);
  }
  for(let i=-4;i<=4;i++)p.arrow(45,150+i*r/5,90*profile(i/5),0);
}

const viscosity:Control=["Вязкость, мПа·с",1,10,.5,2];
const labs:Record<string,Experiment>={
  "reynolds-number":{
    title:"Режим течения воды в трубе",controls:[["Скорость, м/с",.01,1,.01,.2],["Диаметр, мм",10,80,1,30],viscosity],
    math:String.raw`Re=\rho vD/\mu`,
    note:"Плотность 1000 кг/м³. Сравните движение частиц при Re ниже 2300 и выше 4000. Переход условный, пульсации показаны схематично.",
    calculate(v,d,mu){
      const re=1000*v*d/mu,noise=Math.min(1,Math.max(0,(re-2300)/1700));
      return {results:{"Число Re":fmt(re),"Режим":re<2300?"Ламинарный":re>4000?"Турбулентный":"Переходный"},
        paint(p,t){channel(p,t,25+220*v,24+d,y=>1-abs(y)**(2+noise*6),noise);p.label(20,27,"Профиль скорости →",gold)}};
    }
  },
  bernoulli:{
    title:"Сужение и перепад давления",controls:[["Скорость на входе, м/с",.5,4,.1,2],["Отношение A₁/A₂",1,4,.1,2]],
    math:"v_2=v_1 A_1/A_2,\\quad p_1-p_2=\\rho(v_2^2-v_1^2)/2",
    note:"Горизонтальный канал, вода без потерь, ρ = 1000 кг/м³. Столбики показывают избыточное давление при входных 150 кПа. Увеличьте сужение и сравните уровни.",
    calculate(v,k){
      const dp=v*v*(k*k-1)/2;
      return {results:{"На выходе":fmt(v*k,"м/с"),"Падение давления":fmt(dp,"кПа"),"Давление на выходе":fmt(150-dp,"кПа")},
        paint(p,t){
          const h=(x:number)=>65*(1-(1-1/k)*Math.min(1,Math.max(0,(x-220)/220)));
          for(const [x,pressure] of [[120,150],[560,150-dp]]){
            p.box(x-7,112-pressure*.48,14,88+pressure*.48,blue);
            p.label(x-47,100-pressure*.48,fmt(pressure,"кПа"));
          }
          for(const j of [-1,1])p.line(seq(80,u=>[680*u,200+j*h(680*u)]),mint,3);
          // Travel time is proportional to the integral of the cross-section.
          const end=220+110*(1+1/k),total=end+240/k;
          for(let i=0;i<120;i++){
            const s=total*wrap(i*.38197+t*v*38/total),z=s-220;
            const x=s<220?s:s>end?440+(s-end)*k:220+2*z/(1+sqrt(Math.max(0,1-(1-1/k)*z/110)));
            p.dot(x,200+h(x)*1.8*(wrap(i*.7549)-.5),2.6,gold);
          }
        }};
    }
  },
  "navier-stokes":{
    title:"Сдвиг между пластинами",controls:[["Скорость стенки, м/с",.1,3,.1,1],["Зазор, мм",2,20,1,10],viscosity],
    math:"u(y)=U y/H,\\quad \\tau=\\mu U/H",
    note:"Течение Куэтта. Верхняя пластина движется, нижняя неподвижна. При установившемся течении без градиента давления вязкость меняет напряжение, но не линейный профиль.",
    calculate(u,h,m){return {results:{"В центре":fmt(u/2,"м/с"),"Напряжение":fmt(m*u/h,"Па")},
      paint(p,t){channel(p,t,100*u,30+3*h,y=>(1-y)/2);p.label(20,32,"Движущаяся стенка →");p.label(20,284,"Неподвижная стенка")}}}
  },
  hydrostatic:{
    title:"Давление на глубине",controls:[["Глубина, м",0,20,.5,8],["Плотность, кг/м³",800,1300,5,1000]],
    math:"p-p_0=\\rho gh",
    note:"Перемещайте датчик по вертикали. Справа показан профиль избыточного давления. На поверхности p₀ = 101,325 кПа, g = 9,81 м/с².",
    calculate(h,r){
      const dp=r*9.81*h/1000;
      return {results:{"Избыточное":fmt(dp,"кПа"),"Абсолютное":fmt(101.325+dp,"кПа")},
        paint(p,t){
          for(let i=0;i<22;i++)p.box(30,44+i*10,320,10,"hsl(199 72% "+(43-i)+"%)");
          p.line(seq(90,x=>[30+x*320,44+2*sin(24*x+t)]));
          p.line([[400,44],[400+196*r/1300,264]],mint,3);
          const y=44+11*h;p.line([[165,y],[400+9.8*h*r/1300,y]],gold);
          p.dot(165,y,8,gold);p.dot(400+9.8*h*r/1300,y,5,gold);
          p.label(30,28,"0 м");p.label(30,287,"20 м");p.label(396,28,"Δp →");p.label(185,y-8,fmt(h,"м"));
        }};
    }
  },
  torricelli:{
    title:"Струя из резервуара",controls:[["Напор, м",.2,5,.1,2],["Высота отверстия, м",.5,4,.1,2]],
    math:"v=\\sqrt{2gh},\\quad x=2\\sqrt{hH}",
    note:"Уровень воды поддерживается постоянным. Струя вылетает горизонтально, сопротивлением воздуха пренебрегаем. Измените высоту отверстия H при неизменном напоре h.",
    calculate(h,H){
      const v=sqrt(19.62*h),x=2*sqrt(h*H);
      return {results:{"Скорость":fmt(v,"м/с"),"Дальность":fmt(x,"м")},
        paint(p,t){
          const y=265-H*26;
          p.box(24,y-26*h,133,26*(H+h),"#126f9f");
          p.line([[24,20],[24,265],[157,265],[157,20]],blue,3);
          p.line([[0,265],[680,265]],white);
          p.label(43,y-6,fmt(h,"м"));p.label(43,y+23,"H");
          for(let i=0;i<90;i++){const f=wrap(i/90+t*.45/sqrt(H));p.dot(157+26*x*f,y+26*H*f*f,3,mint)}
          p.label(157+13*x,289,fmt(x,"м"),gold);
        }};
    }
  },
  poiseuille:{
    title:"Ламинарный поток в капилляре",controls:[["Радиус, мм",.5,3,.1,2],["Перепад, Па",10,300,5,100],viscosity],
    math:"u(r)=\\frac{\\Delta p(R^2-r^2)}{4\\mu L},\\quad Q=\\pi R^2 u(0)/2",
    note:"Длина трубы 1 м. Стрелки показывают относительный профиль. Удвойте радиус при том же перепаде и проверьте, во сколько раз изменится расход.",
    calculate(r,dp,m){
      const u=dp*r*r/(4000*m);
      return {results:{"Скорость на оси":fmt(u,"м/с"),"Расход":fmt(PI*r*r*u/2,"мл/с")},
        paint(p,t){channel(p,t,360*sqrt(u),32*r,y=>1-y*y);p.label(20,30,"Δp = "+fmt(dp,"Па"))}};
    }
  },
  "drag-force":{
    title:"Сопротивление воздушному потоку",controls:[["Скорость, м/с",1,40,1,15],["Площадь, м²",.1,2,.1,.8],["Коэффициент Cᴅ",.1,1.5,.05,.5]],
    math:"F_d=C_d\\,qA,\\quad q=\\rho v^2/2",
    note:"Для воздуха ρ = 1,225 кг/м³. Для длины стрелки силы использована логарифмическая шкала. Линии обтекания условные.",
    calculate(v,a,c){
      const q=.6125*v*v,f=c*q*a;
      return {results:{"Скоростной напор":fmt(q,"Па"),"Сила":fmt(f,"Н")},
        paint(p,t){
          const r=56*sqrt(a);
          for(let i=0;i<180;i++){
            const x=680*wrap(i*.377+t*v/100),y=wrap(i*.618)-.5;
            p.dot(x,150+230*y+Math.sign(y)*r*bell((x-260)/85)*(1-2*abs(y)),2,blue);
          }
          p.dot(260,150,r,"#20668c");p.arrow(260,150,Math.min(390,38*Math.log1p(f)),0);
          p.label(18,27,"Воздух →");p.label(370,132,fmt(f,"Н"),gold);
        }};
    }
  },

  "barotropic-quasigeostrophic":{
    title:"Волна Россби",controls:[["Длина волны, км",1000,6000,100,4000],["Западный поток, м/с",0,30,1,6]],
    math:"c=U-\\beta/k^2,\\quad k=2\\pi/\\lambda",
    note:"Линейная зональная волна на β-плоскости, β = 1,6·10⁻¹¹ м⁻¹с⁻¹. Отрицательная фазовая скорость означает смещение гребней на запад.",
    calculate(l,u){
      const c=u-1.6e-11*(l*1000/tau)**2;
      return {results:{"Скорость фазы":fmt(c,"м/с"),"Относительно потока":fmt(c-u,"м/с")},
        paint(p,t){
          for(let i=-3;i<=3;i++)p.plot(x=>150+i*23+42*sin(tau*(6000*x-60*c*t)/l),i?blue:gold,i?1:4);
          p.label(36,26,"Запад");p.label(570,26,"Восток");
        }};
    }
  },
  "generalized-barotropic-vortex":{
    title:"Отклик вихря на гармонический источник",controls:[["Масштаб L₀, км",100,2000,50,500],["Длина волны, км",500,6000,100,2000]],
    math:"q=-\\frac{S\\cos(kx)}{k^2+L_0^{-2}},\\quad G=\\frac{k^2}{k^2+L_0^{-2}}",
    note:"Одномерное сечение уравнения Гельмгольца. Золотом показан нормированный источник, бирюзовым — отклик относительно случая L₀ → ∞. Знак меняется из-за оператора Лапласа.",
    calculate(l,w){
      const G=1/(1+(w/(tau*l))**2);
      return {results:{"Относительная амплитуда":fmt(G),"Ослабление":fmt(100*(1-G),"%")},
        paint(p,t){
          const wave=(x:number)=>cos(tau*x*6000/w);
          p.plot(x=>150-95*wave(x),gold);p.plot(x=>150+95*G*wave(x));
          const x=wrap(t/8);p.dot(40+600*x,150+95*G*wave(x),6,white);p.label(32,28,"Сечение длиной 6000 км");
        }};
    }
  },
  "baroclinic-quasigeostrophic":{
    title:"Термический ветер",controls:[["Градиент к северу, К/100 км",-4,4,.1,-1],["Верхний уровень, гПа",300,900,25,500]],
    math:"u_2-u_1=-\\frac{R_d}{f}\\frac{\\partial T}{\\partial y}\\ln\\frac{p_1}{p_2}",
    note:"Северное полушарие, f = 10⁻⁴ с⁻¹, Rд = 287 Дж/(кг·К). Внизу ветер направлен на восток со скоростью 5 м/с. Смените знак температурного градиента.",
    calculate(g,h){
      const du=-28.7*g*Math.log(1000/h);
      return {results:{"Сдвиг":fmt(du,"м/с"),"Верхний ветер":fmt(5+du,"м/с")},
        paint(p,t){
          for(let j=0;j<=5;j++){
            const u=5+du*j/5,y=248-39*j;
            p.label(12,y+5,fmt(1000*(h/1000)**(j/5),"гПа"));
            p.arrow(370,y,u*1.95,0);
            for(let i=0;i<18;i++)p.dot(130+530*wrap(i/18+t*u/450),y+9,2);
          }
        }};
    }
  },
  "primitive-sigma":coordinate(false),
  "regional-wrf":coordinate(true),
  "primitive-isobaric":{
    title:"Геострофический баланс на изобарической поверхности",controls:[["Перепад высоты, м",-100,100,5,50],["Широта, ° с. ш.",15,80,1,50]],
    math:"u_g=-g\\Delta Z/(f\\Delta y),\\quad f=2\\Omega\\sin\\varphi",
    note:"Перепад высоты одной изобарической поверхности с юга на север за 500 км. В стационарном балансе сила Кориолиса компенсирует градиент геопотенциала. Восток справа.",
    calculate(z,lat){
      const f=1.4584e-4*sin(lat*PI/180),u=-9.81*z/(f*500000);
      return {results:{"Зональный ветер":fmt(u,"м/с"),"Параметр Кориолиса":fmt(f*1e5,"× 10⁻⁵ с⁻¹")},
        paint(p,t){
          for(let i=0;i<9;i++){
            const y=50+25*i;
            p.label(12,y,fmt(5500+z*(.5-i/8),"м"));
            p.line([[100,y],[660,y]],blue,1);
            for(let j=0;j<20;j++)p.dot(100+560*wrap(j/20+t*u/100),y,3,gold);
          }
          p.label(16,23,"Север");p.arrow(360,22,u*5,0);
        }};
    }
  },
  "shallow-water":{
    title:"Длинная волна на мелкой воде",controls:[["Глубина, м",2,80,1,20],["Амплитуда, см",1,15,1,8]],
    math:"c=\\sqrt{gH},\\quad u_{max}=a\\sqrt{g/H}",
    note:"Линейная волна длиной 2 км без вращения. Вертикальный масштаб увеличен. Измените глубину и сравните скорость гребня и скорость воды.",
    calculate(h,a){
      const c=sqrt(9.81*h);
      return {results:{"Скорость гребня":fmt(c,"м/с"),"Максимум скорости воды":fmt(c*a/(100*h),"м/с")},
        paint(p,t){
          const w=(x:number)=>cos(tau*(2*x-t*c/80));
          for(let i=0;i<300;i++){
            const y=85-a*2*w(i/300);p.box(40+i*2,y,2,155+h-y,"#125d86");
          }
          p.plot(x=>85-a*2*w(x));
          for(let j=0;j<13;j++)p.arrow(50+j*48,130,2*a*w((10+j*48)/600),0);
          p.label(40,28,"0 км");p.label(592,28,"4 км");
        }};
    }
  },
  "global-spectral":{
    title:"Восстановление поля по гармоникам",controls:[["Число гармоник",1,12,1,4],["Амплитуда, К",1,10,1,5]],
    math:"T_N(x)=\\frac{4A}{\\pi}\\sum_{j=1}^N\\frac{\\sin((2j-1)x)}{2j-1}",
    note:"Сечение вдоль параллели вместо полного сферического разложения. Добавляйте нечётные гармоники и наблюдайте выбросы у скачков температуры. Маркер проходит вдоль профиля.",
    calculate(n,a){
      const f=(x:number)=>Array.from({length:n},(_,i)=>sin((2*i+1)*tau*x)/(2*i+1)).reduce((u,v)=>u+v)*4*a/PI;
      return {results:{"Старшая гармоника":fmt(2*n-1),"Контраст":fmt(2*a,"К")},
        paint(p,t){
          p.plot(x=>150-9*a*Math.sign(sin(tau*x)),gold,2);p.plot(x=>150-9*f(x));
          const v=wrap(t/9);p.dot(40+600*v,150-9*f(v),6,white);p.label(32,24,"Долгота 0° → 360°");
        }};
    }
  },
  "nested-grids":{
    title:"Вложенная сетка",controls:[["Внешний шаг, км",6,36,3,18],["Кратность вложения",2,6,1,3]],
    math:"\\Delta x_2=\\Delta x_1/r,\\qquad \\Delta t_2=60/r",
    note:"Внешний шаг времени 60 с. Внутри рамки сетка мельче. При том же отношении шага времени к шагу пространства для одной и той же площади требуется примерно r³ обновлений.",
    calculate(dx,r){
      return {results:{"Внутренний шаг":fmt(dx/r,"км"),"Шаг времени":fmt(60/r,"с"),"Работа на площади":fmt(r**3,"×")},
        paint(p,t){
          const h=dx+12;
          for(let i=0;i<680;i+=h){p.line([[i,0],[i,300]],blue,1);p.line([[0,i],[680,i]],blue,1)}
          const x=h*Math.floor(240/h),y=h*Math.floor(70/h);
          p.box(x,y,5*h,4*h,"#0c394f");
          for(let i=0;i<=5*r;i++){
            const d=h*i/r;p.line([[x+d,y],[x+d,y+4*h]],mint,1);
            if(i<=4*r)p.line([[x,y+d],[x+5*h,y+d]],mint,1);
          }
          p.dot(680*wrap(t/8),y+2*h,8,gold);
        }};
    }
  },
  "ensemble-forecast":{
    title:"Разброс прогнозов температуры",controls:[["Число участников",3,25,2,11],["Масштаб разброса, °C",.5,6,.5,3]],
    math:"T_i(s)=15+3s+a_i s,\\qquad s=t/(48\\,\\text{ч})",
    note:"Учебный ансамбль с симметричными возмущениями. Бирюзовые линии показывают участников, золотая — среднее. Разброс оценивается по выборочной формуле на конце интервала.",
    calculate(n,a){
      const offsets=Array.from({length:n},(_,i)=>a*(2*i/(n-1)-1));
      const sd=sqrt(offsets.reduce((sum,z)=>sum+z*z,0)/(n-1));
      return {results:{"Среднее через 48 ч":"18 °C","Стандартное отклонение":fmt(sd,"°C")},
        paint(p,t){
          for(const d of offsets)p.line([[40,180],[640,180-(3+d)*15]],mint,1.5);
          p.line([[40,180],[640,135]],gold,4);
          const x=wrap(t/7);p.line([[40+600*x,32],[40+600*x,253]],white,1);
          p.label(35,210,"15 °C");p.label(560,281,"48 ч");
        }};
    }
  },
  "coupled-atmosphere-ocean":{
    title:"Обмен теплом между воздухом и водой",controls:[["Воздух, °C",-10,35,1,10],["Океан, °C",0,30,1,24]],
    math:"C_a\\dot T_a=k(T_o-T_a),\\quad C_o\\dot T_o=-C_a\\dot T_a",
    note:"Замкнутая система. Теплоёмкость слоя океана в четыре раза выше, время релаксации разности температур — сутки. Сравните равновесие с обычным средним.",
    calculate(a,b){
      const e=(a+4*b)/5;
      return {results:{"Равновесие":fmt(e,"°C"),"Разность через сутки":fmt((a-b)/Math.E,"°C")},
        paint(p,t){
          for(const [v,col] of [[a,gold],[b,blue]] as const){
            const y=(x:number)=>208-4*(e+(v-e)*exp(-5*x));
            p.plot(y,col);const x=wrap(t/10);p.dot(40+600*x,y(x),6,col);
          }
          p.label(35,32,"Воздух",gold);p.label(134,32,"Океан",blue);p.label(550,278,"5 суток");
        }};
    }
  },
  "barotropic-quasisolenoidal":vortex("stream"),
  "quasisolenoidal-divergent":vortex("div"),
  "euler-equations":vortex("euler"),
  "chemistry-transport":diffusion("plume"),
  mesoscale:diffusion("heat"),
  "local-city":diffusion("city"),
  "turbulence-k-epsilon":diffusion("eddy")
};


function coordinate(wrf:boolean):Experiment{
  const top=wrf?100:0;
  return {title:wrf?"Рельеф и вертикальная координата η":"Поверхности постоянной σ",
    controls:[["Давление на вершине, гПа",550,950,10,750],[wrf?"Уровень η":"Уровень σ",.1,1,.05,.6]],
    math:wrf?"p=p_t+\\eta(p_s-p_t)":"p=\\sigma p_s",
    note:"Идеализированный разрез. Давление увеличивается вниз. Золотом выделен выбранный уровень, маркер сканирует его вдоль склона. Верхняя граница "+top+" гПа.",
    calculate(ps,s){
      const pressure=(x:number)=>1000-(1000-ps)*bell((x-.5)/.14);
      return {results:{"Над вершиной":fmt(top+s*(ps-top),"гПа"),"Над равниной при 1000 гПа":fmt(top+s*(1000-top),"гПа")},
        paint(p,t){
          const y=(x:number,k:number)=>40+220*k*(pressure(x)-top)/(1000-top);
          for(let i=0;i<200;i++){const h=y(i/200,1);p.box(40+i*3,h,3,300-h,"#27515b")}
          for(let i=0;i<=10;i++)p.plot(x=>y(x,i/10),blue,1);
          p.plot(x=>y(x,s),gold);const x=wrap(t/9);p.dot(40+600*x,y(x,s),6,white);
          p.label(36,25,fmt(top,"гПа"));
        }};
    }};
}

function vortex(kind:"stream"|"div"|"euler"):Experiment{
  const div=kind==="div",euler=kind==="euler";
  return {
    title:div?"Вращение и расходимость":euler?"Давление во вращающейся жидкости":"Скорость из функции тока",
    controls:[["Угловая скорость, рад/с",-2,2,.1,1],div?["Радиальная скорость на краю, м/с",-1,1,.1,.3]:["Радиус, м",1,5,.25,3]],
    math:div?"u=-\\omega y+ax,\\ v=\\omega x+ay,\\ \\nabla\\cdot v=2a":euler?"p(r)-p(0)=\\rho\\omega^2r^2/2":"\\psi=\\omega(x^2+y^2)/2,\\quad u=-\\omega y,\\ v=\\omega x",
    note:div?"Круг радиусом 1 м. Положительное a означает расходимость. Частицы добавляются на входе в показанную кольцевую область.":"Твердотельное вращение в горизонтальной плоскости. "+(euler?"Для воды плотностью 1000 кг/м³ давление растёт к периферии.":"Линии тока совпадают с окружностями. Разверните вращение сменой знака ω."),
    calculate(w,b){
      const radius=div?1:b, speed=w*radius;
      return {results:{"Скорость на краю":fmt(Math.hypot(speed,div?b:0),"м/с"),[div?"Дивергенция":euler?"Перепад давления":"Вихрь"]:euler?fmt(500*speed**2,"Па"):fmt(div?2*b:2*w,"с⁻¹")},
        paint(p,t){
          const R=div?121:50+14*b;
          for(let i=1;i<=5;i++)p.line(seq(100,v=>[340+R*i*cos(v*tau)/5,150+R*i*sin(v*tau)/5]),"#377591",1);
          for(let i=0;i<140;i++){
            const phase=tau*wrap(.613*i)+w*t,r=R*(div?exp(-2+2*wrap(i*.319+b*t/2)):sqrt(wrap(i*.319)));
            p.dot(340+r*cos(phase),150-r*sin(phase),2.6,i%5?mint:gold);
          }
          p.arrow(340+R,150,div?b*55:0,-w*40);
          p.label(20,32,"R = "+fmt(radius,"м"));
        }};
    }
  };
}

function diffusion(kind:"plume"|"heat"|"city"|"eddy"):Experiment{
  const eddy=kind==="eddy",city=kind==="city",plume=kind==="plume";
  return {
    title:eddy?"Вихревая вязкость":city?"Городской остров тепла":plume?"Перенос и рассеяние примеси":"Горизонтальное перемешивание",
    controls:eddy?[["Энергия k, м²/с²",.1,2,.1,1],["Диссипация ε, м²/с³",.05,1,.05,.2]]:
      [["Ветер, м/с",0,10,.5,4],["Диффузия, м²/с",1,100,1,25]],
    math:eddy?"\\nu_t=0.09k^2/\\varepsilon,\\quad \\sigma^2=1+2\\nu_t t":"x_c=Ut,\\quad \\sigma^2=50^2+2Kt,\\quad A=A_0\\,50/\\sigma",
    note:eddy?"При постоянных k и ε покажем расширение одномерного пятна за 60 с. Для примера коэффициент переноса принят равным вихревой вязкости.":(city?"После прекращения нагрева над городской застройкой возмущение переносится по ветру. ":plume?"Мгновенный выброс без реакции и осаждения. ":"Температурная аномалия распространяется вдоль горизонтального среза. ")+"Гауссов профиль через 120 с показан золотом. Площадь под кривой сохраняется.",
    calculate(a,b){
      const k=eddy ? .09*a*a/b:b,w=eddy?1:50,end=eddy?60:120,u=eddy?0:a;
      const sigma=(t:number)=>sqrt(w*w+2*k*t);
      return {results:{[eddy?"Вихревая вязкость":"Смещение"]:eddy?fmt(k,"м²/с"):fmt(end*u,"м"),"Ширина σ":fmt(sigma(end),"м"),"Остаток пика":fmt(100*w/sigma(end),"%")},
        paint(p,t){
          const profile=(x:number,s:number)=>245-186*w/sigma(s)*bell(((x-(eddy ? .5:.2))*(eddy?160:2200)-u*s)/sigma(s));
          p.plot(x=>profile(x,end),gold,2);p.plot(x=>profile(x,end*wrap(t/10)),mint,3);
          if(city)for(let i=0;i<12;i++)p.box(105+9*i,249,7,10+i%4*9,blue);
          p.label(26,28,plume?"Концентрация":eddy?"Профиль примеси":"Температурная аномалия");
          p.label(526,278,fmt(end,"с"),gold);
        }};
    }
  };
}

// Representative horizontal spacing from the catalogue, in km.
const spacing:Record<string,number>={
  "ecmwf-ifs-hres":9,"ecmwf-ifs-025":25,"ecmwf-aifs":25,"icon-global":13,
  "icon-eu":6.5,"icon-d2":2.2,gfs:13,hrrr:3,arpege:7.5,arome:1.3,
  gdps:25,rdps:10,hrdps:2.5,"ukmo-global":17,ukv:1.5
};
function resolution(dx:number):Experiment{
  return {title:"Что видит расчётная сетка",controls:[["Ширина фронта, км",2,100,1,20],["Сдвиг сетки, % шага",0,100,5,50]],
    math:"T(x)=15+5\\tanh(x/W),\\qquad N=W/\\Delta x",
    note:"Учебная выборка по шагу из карточки. Для переменной сетки взят минимальный шаг. Бирюзовая кривая — идеальный профиль, золотая — линейная интерполяция отсчётов. Это не прогноз системы. Сравните узкий фронт на разных сетках.",
    calculate(w,shift){
      return {results:{"Шаг сетки":fmt(dx,"км"),"Шагов на масштаб W":fmt(w/dx),"Контраст":"10 °C"},
        paint(p,t){
          const y=(x:number)=>150-88*Math.tanh(x/w);
          p.plot(x=>y(240*x-120),mint,4);
          const pts:Point[]=[];
          for(let i=-Math.ceil(120/dx)-1;i<=Math.ceil(120/dx)+1;i++){
            const z=dx*(i+shift/100),x=340+z*2.5;
            pts.push([x,y(z)]);p.line([[x,40],[x,258]],"#274964",1);p.dot(x,y(z),Math.min(4,dx),gold);
          }
          p.line(pts,gold,2);
          const z=240*wrap(t/10)-120;p.dot(340+z*2.5,y(z),6,white);
          p.label(18,28,"10 → 20 °C");p.label(20,285,"−120 км");p.label(320,285,"0 км");p.label(566,285,"120 км");
        }};
    }};
}
export function experiment(slug:string){
  return labs[slug] ?? (spacing[slug]?resolution(spacing[slug]):undefined);
}

labs.balloon={
 title:"Метеозонд над горами",
 controls:[["Высота зонда, км",0,15,.1,4],["Температура слоя, К",230,310,1,280]],
 math:"p=p_0 e^{-gh/(RT)},\\quad V/V_0=p_0/p",
 note:"Поднимите зонд. В разреженном воздухе оболочка расширяется. Температура газа постоянна, объём у земли 1 м³, натяжением оболочки пренебрегаем. Радиус пропорционален кубическому корню из объёма.",
 calculate(h,T){
  const ratio=exp(9810*h/(287*T)),r=16*Math.cbrt(ratio);
  return {results:{"Давление":fmt(1013.25/ratio,"гПа"),"Объём шара":fmt(ratio,"м³"),"Плотность воздуха":fmt(101325/ratio/287/T,"кг/м³")},
   paint(p,t){
    for(let i=0;i<60;i++)p.box(0,i*5,680,5,"hsl(208 70% "+(10+i*.52)+"%)");
    for(let i=0;i<550;i++){
      const y=wrap(i*.618);
      if(wrap(i*.75487)<exp(-9810*15*(1-y)/(287*T)))p.dot(680*wrap(i*.317+t*.013),y*280,1.4,"#a4d8eb");
    }
    for(let i=0;i<680;i++){
      const y=277-90*bell((i-100)/42)-50*bell((i-204)/34)-64*bell((i-607)/62);
      p.box(i,y,1,300-y,"#123e50");if(y<207)p.box(i,y,1,211-y,white);
    }
    for(let j=0;j<=15;j+=5)p.label(14,266-j*15,j+" км");
    const x=342+sin(t)*5,y=260-15*h;
    p.line([[84,y],[650,y]],"#ffffff77",1);
    p.line([[x-r*.6,y+r*.7],[x,y+r+12],[x+r*.6,y+r*.7]],white);
    p.box(x-5,y+r+10,10,9,white);p.dot(x,y,r,gold);p.dot(x-r*.32,y-r*.36,r*.23,"#ffdfae");
    p.label(x+52,y-8,fmt(1013.25/ratio,"гПа"));
   }};
 }
};
labs.fall={
 title:"Падение капель в воздухе",
 controls:[["Радиус капли, мкм",2,25,1,12],["Вязкость, мкПа·с",15,23,.1,18]],
 math:"v=2r^2(\\rho_w-\\rho_a)g/(9\\eta)",
 note:"Слева эталонная капля радиусом 10 мкм. Справа капли выбранного размера. Установите 20 мкм и сравните скорости. Размер капель увеличен, высота камеры 10 см.",
 calculate(r,m){
  const v=(a:number)=>2*a*a*998.8*9.81e-4/(9*m);
  return {results:{"Эталон":fmt(v(10),"см/с"),"Выбранная капля":fmt(v(r),"см/с"),"Отношение скоростей":fmt((r/10)**2,"×")},
   paint(p,t){
    for(const [x,a,color] of [[20,10,blue],[350,r,mint]] as const){
     p.box(x,44,310,232,"#123451");p.label(x+12,29,fmt(a,"мкм")+"   ·   "+fmt(v(a),"см/с"),color);
     for(let i=0;i<24;i++){
      const u=x+24+265*wrap(i*.618),y=55+208*wrap(i*.317+t*v(a)/10);
      p.dot(u,y,a*.41,color);p.dot(u-a*.12,y-a*.12,a*.11,white);
     }
    }
   }};
 }
};
labs.ray={
 title:"Луч на границе воздуха и воды",
 controls:[["Угол падения, °",0,80,1,48],["Показатель нижней среды",1,1.65,.01,1.33]],
 math:"\\sin r=\\sin i/n",
 note:"Сверху воздух. Выберите n = 1,33 для воды или 1,50 для стекла. Углы отсчитываются от вертикальной нормали. Метки показывают замедление света в среде.",
 calculate(a,n){
  const i=a*PI/180,r=Math.asin(sin(i)/n);
  return {results:{"Угол преломления":fmt(r*180/PI,"°"),"Скорость относительно воздуха":fmt(1/n)},
   paint(p,t){
    p.box(0,150,680,150,"#105679");p.line([[0,150],[680,150]],blue);
    p.label(15,26,"Воздух");p.label(16,282,"n = "+fmt(n));
    for(let j=0;j<300;j+=12)p.line([[340,j],[340,j+6]],white,1);
    const pt=(s:number):Point=>[340+s*sin(s<0?i:r),150+s*cos(s<0?i:r)];
    p.line([pt(-360),pt(0),pt(360)],gold,3);
    for(let j=-11;j<=11;j++){
     const s=36*(j+wrap(t*2));const [x,y]=pt(s<0?s:s/n);p.dot(x,y,4,white);
    }
    p.label(365,116,fmt(a,"°"));p.label(245,193,fmt(r*180/PI,"°"),mint);
   }};
 }
};
labs.haze={
 title:"Маяк в тумане",
 controls:[["Расстояние, км",.1,10,.1,3],["Ослабление, км⁻¹",.05,2,.05,.6]],
 math:"C/C_0=e^{-\\sigma L},\\qquad L_{2\\%}=3.912/\\sigma",
 note:"Отодвигайте маяк и увеличивайте густоту тумана. Яркость силуэта приближается к яркости фона. Условный порог контраста 2 %.",
 calculate(L,k){
  const c=exp(-L*k);
  return {results:{"Остаточный контраст":fmt(100*c,"%"),"Дальность при 2 %":fmt(3.912/k,"км"),"Силуэт":c<.02?"Ниже порога":"Выше порога"},
   paint(p,t){
    p.box(0,0,680,300,"#afd2e0");p.box(0,218,680,82,"#689ab1");
    const x=120+47*L;
    p.box(x-19,104,38,116,"#193045");p.box(x-19,150,38,36,"#bd4736");
    p.box(x-27,96,54,10,"#142c40");p.box(x-15,69,30,27,gold);p.box(x-22,60,44,10,"#15273b");
    p.box(0,0,680,220,"rgba(175,210,224,"+(1-c)+")");
    for(let i=0;i<95*k;i++)p.dot(680*wrap(i*.618+t*.035),45+166*wrap(i*.439),12,"#ffffff15");
    p.label(20,33,"Контраст "+fmt(100*c,"%"),"#102b43");
    p.arrow(42,250,x-42,0);p.label(42,280,fmt(L,"км"));
   }};
 }
};
labs.sunbeam={
 title:"Солнечный свет и земная поверхность",
 controls:[["Высота Солнца, °",5,90,1,35],["Прозрачность",.1,1,.01,.8]],
 math:"F=1000p^{1/\\sin h},\\quad F_h=F\\sin h",
 note:"При низком Солнце луч проходит более длинный путь через атмосферу. Измените прозрачность и сравните поток на горизонтальной площадке и поперёк луча.",
 calculate(a,k){
  const h=a*PI/180,m=1/sin(h),f=1000*k**m;
  return {results:{"Воздушная масса":fmt(m),"Прямой поток":fmt(f,"Вт/м²"),"На земле":fmt(f/m,"Вт/м²")},
   paint(p,t){
    p.box(0,100,680,160,"#17537a");p.box(0,260,680,40,"#236359");
    const x=425-225*cos(h),y=260-225*sin(h);
    p.dot(x,y,28,"#ffb93744");p.dot(x,y,20,gold);
    for(let j=-2;j<=2;j++){
      const u=425+22*j;
      p.line([[x,y],[u,260]],"#ffda8755");
      for(let i=0;i<9;i++){
        const s=wrap(i/9+t*.36);p.dot(x+(u-x)*s,y+(260-y)*s,3,"rgba(255,215,100,"+k**(s*m)+")");
      }
    }
    p.box(360,256,130,6,gold);p.label(376,285,fmt(f/m,"Вт/м²"));p.label(500,36,fmt(a,"°"));
   }};
 }
};
labs.piston={
 title:"Воздух под поршнем",
 controls:[["Объём, л",.5,3,.1,1.5],["Температура, К",220,450,5,300]],
 math:"p=mRT/V,\\quad \\rho=m/V",
 note:"В цилиндре 2 г сухого воздуха. Сдвиньте поршень, затем нагрейте газ. Количество точек сохраняется, а скорость теплового движения растёт как √T. Столкновения схематичны.",
 calculate(v,T){
  const pressure=2*287*T/v/1000;
  return {results:{"Давление":fmt(pressure,"кПа"),"Плотность":fmt(2/v,"кг/м³"),"Скорость относительно 300 К":fmt(sqrt(T/300),"×")},
   paint(p,t){
    const w=160*v;
    p.box(50,56,500,186,"#142e49");p.box(50,56,w,186,"#0c4961");
    p.line([[550,56],[50,56],[50,242],[550,242]],blue,4);
    p.box(50+w,53,16,192,white);p.box(66+w,141,610-w,18,"#98b7cf");
    const bounce=(a:number)=>1-abs(2*wrap(a)-1);
    for(let i=0;i<95;i++){
      const s=t*sqrt(T/300)*75;
      p.dot(56+(w-12)*bounce(i*.618+s*cos(i)/w),62+174*bounce(i*.391+s*sin(i)/186),3,T>340?gold:mint);
    }
    p.label(50,33,fmt(pressure,"кПа"));p.label(50,275,fmt(v,"л"));
   }};
 }
};
labs.dew={
 title:"Охлаждение воздуха до появления росы",
 controls:[["Температура, °C",0,35,.5,20],["Начальное давление пара, гПа",6.5,35,.5,15]],
 math:"e_s=6.112\\exp(17.67T/(243.5+T)),\\quad RH=100e/e_s",
 note:"Охлаждайте воздух при постоянном общем давлении. До насыщения давление пара постоянно. После достижения точки росы избыток влаги выпадает на стекле. Число капель условное.",
 calculate(T,e){
  const sat=6.112*exp(17.67*T/(243.5+T)),l=Math.log(e/6.112),dew=243.5*l/(17.67-l);
  return {results:{"Точка росы":fmt(dew,"°C"),"Влажность":fmt(Math.min(100,100*e/sat),"%"),"Насыщение":fmt(sat,"гПа"),"Стекло":T<dew?"Выпала роса":"Сухое"},
   paint(p,t){
    p.box(412,21,235,257,"#225775");p.line([[412,21],[412,278]],blue,5);
    p.label(27,34,"Пар",mint);p.label(435,49,"Стекло",white);
    for(let i=0;i<Math.min(sat,e)*5;i++)p.dot(25+365*wrap(i*.618+t*.035),60+208*wrap(i*.371+t*.06*cos(i)),3,mint);
    for(let i=0;i<(e-sat)*3;i++){
      const x=430+194*wrap(i*.618),y=68+195*wrap(i*.391+t*.02);
      p.dot(x,y,5+i%5,blue);p.dot(x-2,y-2,2,white);
    }
   }};
 }
};
labs.tower={
 title:"Ветер на разных высотах",
 controls:[["Скорость трения, м/с",.1,1,.05,.4],["Шероховатость, м",.01,.5,.01,.1]],
 math:"u(z)=u_*\\ln(z/z_0)/0.4,\\quad K=0.4u_*z",
 note:"Четыре анемометра в нейтральном приземном слое. Увеличьте шероховатость и сравните движение воздушных частиц на высоте 2 и 20 м. Скорость вращения условная.",
 calculate(u,r){
  const v=(z:number)=>u*Math.log(z/r)/.4;
  return {results:{"Ветер на 10 м":fmt(v(10),"м/с"),"K на 10 м":fmt(4*u,"м²/с"),"Путь смешения на 10 м":"4 м"},
   paint(p,t){
    p.box(0,272,680,28,"#225245");p.box(142,25,5,248,white);
    for(const z of [2,6,12,20]){
      const y=270-11*z,s=v(z);
      p.label(20,y+5,fmt(z,"м"));p.label(555,y+5,fmt(s,"м/с"),gold);
      for(let j=0;j<3;j++){
        const a=t*s+j*tau/3,x=144+16*cos(a),h=y+16*sin(a);
        p.line([[144,y],[x,h]],blue);p.dot(x,h,5,mint);
      }
      for(let i=0;i<28;i++)p.dot(184+348*wrap(i*.618+t*s/24),y+22*(wrap(i*.31)-.5),2,blue);
    }
   }};
 }
};
