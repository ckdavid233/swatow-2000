// The scale is metric. Pan patina, glazed rims and the cooked edge have
// separate microstructures. No photograph of a meal is mapped to a plane.
if(kind>=132 && kind<=153) {
 let bind=i.rest;
 let cut=vec2f(bind.x+.511*bind.y,bind.z-.717*bind.y);
 let uvw=select(site,cut,part>=100);
 // Flatten two oblique tangents of the real position in metres, with no
 // dependence on the viewing vector. A cut scallion still has the same spots
 // if a light switches on or the camera circles the plate.

 let pixel=max(length(dpdx(cut)),length(dpdy(cut)));
 let fine=invs(.00067,.0029,pixel);
 let farAttenuation=invs(.0028,.009,pixel);
 let cells=mix(.5,value2(cut*149.8),farAttenuation);
 let flake=mix(.5,value2(cut*413.64+vec2f(-.324,.244)),fine);
 // Continuous fields survive a macro focus pull. Quantised square cells
 // looked especially coarse against the translucent starch of a fried cake.
 let fibres=value2(cut*vec2f(1841.,2627.)+vec2f(.36*cells,.419*flake));
 let grit=mix(.5,.611*fibres+.389*value2(cut*3737.78+vec2f(2.*flake,1.57*cells)),invs(.00027,.00137,pixel));
 let tgrain=mix(.5,value2(cut*1123.73),fine);
 let frost=vec3f(flake-.495,tgrain-.5,1.);
 let vcoat=normalU(G.eye.xyz-p);
 let glancing=pow(sat(1.-abs(dot(vcoat,n))),2.25);
 if(kind==132 || kind==149){
  let coat=tile(uvw*17.04,5).g;
  let pits=tile(uvw*31.371,1).g;
  let fresh=kind==132;
  a=i.tint*(.789+.266*coat+.153*pits+.154*flake+.101*cells);
  roughness=select(.673+.146*pits,.209+.119*coat+.105*pits,fresh);
  metal=.008;
  n=perturb(n,p,uvw,scratches(uvw*12.731,3),select(.064,.094,fresh));
  let oilLine=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(-.271,.817,.347)))),21.);
  emit+=a*select(.019,.044,fresh)+vec3f(.041,.031,.016)*glancing;
  if(fresh){
    // Sesame dressing is thin and glossy on the raised strands, in small
    // ochre clumps where it settles in the bowl. Keep the variation local.
    let gravy=ss(.33,.733,crumb(bind*vec3f(74.,109.,94.))+.15*flake);
    a*=mix(vec3f(.774,.618,.519),vec3f(1.077,1.028,.968),gravy);
    let lampEdge=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(.619,.738,-.23)))),42.);
    let cooked=part>=100&&abs(mechanisms[(part-100)*2+1].w-30.)<.1;
    let lifted=part>=100&&abs(mechanisms[(part-100)*2+1].w-35.)<.1;
    // Fresh wheat is paler in the strainer. Sesame darkens the dressed bowl.
    let satiny=ss(.221,.756,flake*.398+grit*.361+cells*.339);
    let starch=crumb(bind*vec3f(652.,441.,743.));
    a*=vec3f(1.025,1.014,.957)*(.758+.297*starch+.182*satiny);
    a=mix(a,vec3f(.865,.588,.232),select(.037,.412,cooked));
    if(lifted){
      diffuse.x=max(.422,diffuse.x*.816);
      diffuse.w=max(diffuse.w*.781,.224);
      emit+=a*.026;
    }
    if(cooked){
      diffuse.x=max(.616,diffuse.x);
      emit+=a*.041;
    }
    n=perturb(n,p,cut,vec3f(tgrain-.5,starch-.5,1.),.112);
    let glossy=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(.217,.661,.718)))),58.);
    let slick=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(-.576,.436,-.692)))),46.);
    emit+=vec3f(.677,.523,.311)*(.71*glossy+.62*slick)*(.27+.88*satiny);
    emit+=(vec3f(.277,.216,.132)*oilLine+vec3f(.391,.282,.174)*lampEdge)*(.406+.519*flake);
    // A porous layer of ground sesame sits below the last few drops of oil.
    let dressing=ss(.397,.836,.497*grit+.214*starch+.399*flake);
    a=mix(a,vec3f(.501,.216,.058)*(.811+.422*grit),dressing*select(.391,.057,cooked));
    roughness=mix(roughness,.309+.058*starch,.484*dressing)-select(.012,.067,cooked);
    if(!lifted&&!cooked){
      diffuse.x=max(diffuse.x,.139);
      emit+=a*.044;
    }
  }
 }else if(kind==133||kind==134){
  let z=uvw*vec2f(11.1,29.71);
  let fibers=tile(z+vec2f(.24*z.y,-.38*z.x),6).g;
  let fat=tile(uvw*11.618,1).g;
  let brine=tile(uvw*23.698,4).g;
  let strand=value2(vec2f(cut.x*317.1+cut.y*71.,cut.y*1278.2+cut.x*396.)+vec2f(.3*flake,2.33*cells));
  let sock=ss(.243,.829,.759*strand+.426*flake);
  let soft=ss(.704,.911,.756*fat+.371*fibers+.336*cells);
  let vein=ss(.547,.752,.537*strand+.41*cells+.198*flake);
  let trim=kind==134;
  a=mix(i.tint*(.623+.666*fibers+.271*brine),vec3f(.835,.572,.309),soft*select(.298,.151,trim));
  a*=.608+.273*sock+.254*flake+.16*grit+.087*tgrain;
  a=mix(a,vec3f(.946,.697,.512),.359*vein*fine);
  n=perturb(n,p,z,vec3f(scratches(z,6).xy+.64*frost.xy,1.),select(.302,.344,trim));
  let grain=crumb(bind*vec3f(846.,1189.,741.));
  let grainyCut=ss(.209,.742,grain*.736+.34*grit);
  let lean=ss(.528,.74,strand*.424+grain*.55+.198*flake);
  a*=.81+.163*grainyCut+.188*lean;
  if(!trim){
    a=mix(a,vec3f(.665,.316,.205),.206*(1.-lean));
    // Individual fibres have irregular, broken ends. The darker lines are
    // in the cut itself and disappear when the light rakes over the ridge.
    let crosscut=vec2f(cut.x*563.+cut.y*263.,cut.y*1963.-cut.x*716.);
    let moist=value2(crosscut+vec2f(cells,2.17*flake+2.49*grain));
    let tissue=ss(.588,.821,.671*moist+.397*grit+.116*flake);
    let ridge=ss(.544,.831,.589*flake+.164*grain+.398*moist);
    a=mix(a,vec3f(.543,.219,.104),.147+.214*tissue);
    a=mix(a,vec3f(.923,.699,.432),ridge*.231)*(.826+.221*grit+.092*moist);
    a*=vec3f(.976,.914,.831);
    let juices=ss(.438,.718,cells*.408+flake*.319+grit*.304);
    emit+=vec3f(.232,.164,.106)*juices*pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(.347,.833,.374)))),41.);
    n=perturb(n,p,cut,vec3f(grain-.5,grainyCut-.5,1.),.229);
  }
  if(trim){
    emit+=vec3f(.039,.018,.006);
    a*=vec3f(1.024,.937,.84);
  }
  roughness=select(.346,.229,trim)+.103*brine-.065*soft;
  metal=.009;emit+=vec3f(.023,.009,.004)*(.479+.761*soft)+a*glancing*.093;
 }else if(kind==135 || kind==140){
  let v=tile(uvw*26.037,4).g;
  a=i.tint*(.791+.991*v)*vec3f(.987,1.149,.976);
  roughness=.241+.243*v;
  n=perturb(n,p,uvw,scratches(uvw*14.61,4),.24);
  emit+=a*(.087+.201*glancing)+vec3f(.0041,.0121,.00128)*(.413+grit);
 }else if(kind==136||kind==137||kind==142||kind==148){
  let boiling=kind==142;
  let chili=kind==148;
  let clear=kind==137;
  let mottle=tile(uvw*8.163,5).g;
  let spice=tile(uvw*16.553,8).g;
  let rim=ss(.374,.786,mottle*.527+spice+.221*cells);
  let freq=select(3.469,6.913,boiling);
  let h=select(.026,.113,boiling);
  let t=time()*select(.019,.107,boiling);
  let micro1=scratches(uvw*freq+vec2f(.041,t),3);
  let micro2=scratches(uvw*8.633+vec2f(-.3*t,-.13*t),4);
  n=perturb(n,p,uvw,vec3f(micro1.xy+.698*micro2.xy,1.),select(h,.197,chili));
  a=i.tint*(.712+.431*mottle+.232*spice+rim*.119);
  if(chili){
   let bits=ss(.429,.841,flake*.617+grit*.247+.368*tgrain);
   let shinyoil=ss(.36,.68,.28*grit+.46*flake+.39*cells);
   a=mix(a,vec3f(.149,.009,.0007),.617*bits);
   a=mix(a,vec3f(.672,.118,.006),.258*shinyoil);
   let lamp=pow(sat(dot(reflect(-vcoat,n),normalU(vec3f(-.674,.632,.381)))),38.);
   emit+=vec3f(.0146,.0022,.00039)*shinyoil+vec3f(.644,.528,.318)*lamp*shinyoil;
   a+=vec3f(.272,.102,.005)*ss(.743,.958,.408*grit+.364*cells+.417*flake);
   n=perturb(n,p,cut,frost,.169);
  }else if(clear){
    let oilMotes=smoothstep(.56,.594,cells+.117*flake);
    if(part<100 && G.meal.w>.001){
      // Relate small concentric disturbances to the water falling from
      // nineteen separate groups of draining holes, never to camera space.
      let cc=vec2f(/* SKIMMER_CENTRE */)+G.meal.z*vec2f(-.0402,-.0452);
      let rel=p.xz-cc;
      var rip=vec2f(0.);
      for(var stream=0;stream<6;stream++){
        let k=f32(stream);let frac=fract(k*.6180339+.129);
        let tick=fract(time()*(3.46+.71*frac)+frac+.013);
        let dir=vec2f(cos(2.39*k),sin(2.39*k));
        let v0=rel-dir*(.023+.051*frac);
        let r0=length(v0);let w=r0-.076*tick;
        let amp=(1.-tick)*ss(.0,.068,tick)*invs(.001,.013,abs(w));
        rip+=amp*sin(495.*w)*v0/max(r0,.0006);
      }
      let h0=.137*G.meal.w*invs(.098,.158,length(rel));
      n=normalU(n+vec3f(rip.x,0.,rip.y)*h0);
      emit+=vec3f(.693,.523,.327)*h0*abs(rip.x+.71*rip.y);
    }
    a*=.747+.176*flake+.101*grit-.103*oilMotes;
    if(part<100){
      let boil=value2(p.xz*36.8+time()*.613);
      let froth=ss(.731,.918,.413*flake+.513*grit+.267*boil);
      let membrane=ss(.311,.779,.377*cells+.328*value2(p.xz*87.+time()*.291)+.492*boil);
      let silver=ss(.74,.853,.632*fibres+.416*cells);
      a+=vec3f(.127,.114,.096)*membrane*(froth+.464*silver);
      n=perturb(n,p,cut,vec3f(grit-.5,boil-.5,1.),.092*membrane);
      emit+=vec3f(.033,.027,.017)*membrane*(.38+froth+silver);
    }
    n=perturb(n,p,cut,frost,.074);
  }
  if(boiling){
    a*=.49+.167*G.meal.y;
    if(part<100){
      // Fine amber residues and shearing hot oil radiate away from the
      // roll. Project the disturbances at their actual location in the pan.
      let centre=vec2f(/* GRIDDLE_CENTRE */);
      let arc=distance(p.xz,centre);
      let heat=time()*.281;
      let oilspot=value2(p.xz*vec2f(19.,14.)+vec2f(-heat,heat*.251));
      let flour=ss(.81,.965,.666*flake+.429*grit)*ss(.397,.639,oilspot);
      let bubbles=ss(.847,.973,.697*tgrain+.383*grit+.029*oilspot)*ss(.48,.766,.628*oilspot+.413*cells);
      let adv=G.meal.x-.719;
      let pulse=select(G.meal.x,adv,G.meal.x>.6);
      let margin=arc-.026-.482*pulse+.0027*(oilspot-.511);
      let wake=sin(margin*512.)*invs(.002,.029,abs(margin));
      let splash=ss(.0,.113,G.meal.x)*invs(.161,.396,G.meal.x)+ss(.717,.818,G.meal.x)*invs(.86,.997,G.meal.x);
      let wavex=.039*oilspot+.038*wake*splash;
      n=normalU(n+vec3f(wavex,0.,wavex*.53));
      a=a*(.713+.584*oilspot)+vec3f(.091,.046,.016)*flour;
      emit+=vec3f(.179,.131,.064)*bubbles+vec3f(.024,.016,.003)*flour*oilspot;
    }
  }
  roughness=select(.127,.189,chili)+.052*mottle+.056*spice;
  metal=select(.045,.237,boiling);
  if(chili && part>=100){
    a=vec3f(.798,.044,.004)*(.912+.17*grit);
    emit+=vec3f(.129,.008,.002);
  }
  emit+=a*(.023+glancing*.07);
  let skyRibbon=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(.48,.79,-.22)))),65.);
  if(!boiling){emit+=vec3f(.51,.365,.213)*skyRibbon;}
  if(part>=100){
    let ov=mechanisms[(part-100)*2+1].w;
    if(abs(ov-31.)<.02 || abs(ov-34.)<.02 || abs(ov-41.)<.02){
      // A wet specular rim wraps the small bubbles. A convex highlight moves
      // with the camera, even in the shade under the shop's striped awning.
      let capLight=sat(dot(n,normalU(vec3f(-.64,.75,.43))));
      a*=.32;roughness=.104;
      if(abs(ov-31.)<.02){emit+=vec3f(.413,.362,.256)*(.47+glancing);}
      let inStock=abs(ov-34.)<.02&&p.z>187.;
      if(inStock){
        // Thin bubble caps retain the colour of the stock below them.
        metal=.004;roughness=.211;
        a=mix(vec3f(.213,.154,.076),vec3f(.367,.291,.174),glancing);
        emit+=vec3f(.067,.056,.034)*(.81+glancing);
      }
      emit+=vec3f(1.,.84,.64)*(.127*glancing+1.891*pow(capLight,23.)+.738*skyRibbon)*select(1.,.311,inStock);
    }
  }
 }else if(kind==138 || kind==139){
  let crisp=kind==139;
  if(part>=100&&abs(mechanisms[(part-100)*2+1].w-32.)<.01){
    // A crust that faced down during the bake sees the ceiling upon landing.
    let flip=ss(.16,.91,G.meal.x);
    let lit=sat(.163+.916*n.y)*flip;
    diffuse.x=mix(diffuse.x,.823,lit);
    diffuse.y=mix(diffuse.y,.471,lit);
    diffuse.w=mix(diffuse.w,.43,lit);
  }
  let pore=tile(uvw*11.124,3).g;
  let scorched=tile(uvw*7.105,4).g;
  let pastry=tile(uvw*16.64,5).g;
  let filling=tile(uvw*4.014,8).g;
  let leaf=ss(.471,.693,scorched+.39*pastry+.46*filling-.193*pore);
  let golden=ss(.659,1.021,pastry+.763*pore+.264*scorched);
  let soot=ss(.587,.879,scorched+.26*filling)*ss(.292,.592,pastry+.151*pore);
  // Broken white starch lies across the minced greens. The browned areas
  // have a thin orange border and isolated dark specks at the contact face.
  let pulp=value2(cut*64.13+vec2f(.87,-.44));
  let chop=value2(vec2f(cut.x*239.+cut.y*38.,cut.y*147.+cut.x*74.));
  let crimp=crumb(bind*vec3f(311.,412.,218.));
  let flaky=ss(.503,.727,.331*cells+.188*flake+.169*tgrain+.251*chop+.129*grit+.192*crimp);
  let grain3=crumb(bind*vec3f(253.,426.,329.));
  let strata=crumb(bind*vec3f(110.,189.,102.));
  let starch=.064+.634*ss(.342,.653,.31*flaky+.479*strata+.263*grain3);
  let charred=ss(.474,.688,.437*pulp+.278*flake+.183*grit+.215*chop);
  let cooked=ss(.481,.647,.326*cells+.149*tgrain+.209*flake+.139*grit+.241*crimp);
  let scorchedBits=ss(.59,.749,.357*flake+.263*tgrain+.183*cells+.211*grit);
  let chive=mix(vec3f(.007,.02,.0017),vec3f(.074,.113,.021),.862*chop+.138*tgrain);
  let ivory=mix(vec3f(.322,.279,.164),vec3f(.895,.816,.621),.81*grit+.19*cells);
  let raw=mix(chive,ivory,.93*starch);
  let crust=mix(vec3f(.119,.026,.002),vec3f(.649,.274,.069),clamp(.33*flake+.41*chop+.371*grit,0.,1.));
  let crackle=ss(.453,.664,.44*pulp+.257*cells+.199*chop+.144*flake+.084*tgrain);
  let hot=mix(mix(chive,ivory,starch*.84),crust,sat(.209*golden+.346*cooked+.773*crackle));
  let charface=hot*(1.-.814*scorchedBits);
  a=mix(raw,charface,select(.218,.989,crisp))*(.573+.533*crimp);
  a*=.76+.266*grain3+.193*tgrain+.191*grit-.08*soot;
  a=mix(a,vec3f(.006,.024,.003),charred*.312*(1.-starch));
  a=mix(a,vec3f(.016,.048,.006),.63*ss(.554,.78,.537*strata+.369*grain3+.117*cells)*(1.-.723*select(0.,1.,crisp)));
  // Flat, cut ribbons under the thin, translucent wrapper. Each pocket has a
  // different direction and width; the centre rib picks up a line of oil.
  let leafUv=cut*167.+vec2f(.147*flake,.16*crimp);
  let leafId=floor(leafUv);
  let leafPos=fract(leafUv)-vec2f(.49);
  let phi=noise2(leafId)*pi;
  let axisL=vec2f(cos(phi),sin(phi));
  let perp=vec2f(-axisL.y,axisL.x);
  let lx=dot(leafPos,axisL);
  let ly=dot(leafPos,perp)+.025*sin(23.*lx+phi);
  let len=.131+.266*noise2(leafId+vec2f(4.,-.51));
  let width=.063+.134*noise2(leafId-1.88);
  let fold=invs(len-.011,len+.038,abs(lx))*invs(width-.014,width+.032,abs(ly));
  let shine=invs(.002,.037,abs(ly+.012))*fold;
  let leafWet=ss(.156,.641,grain3+.217*flake)*select(.832,.616,crisp)*fold;
  let tissue=mix(vec3f(.007,.024,.0009),vec3f(.063,.127,.016),.613*crimp+.291*grit+.296*shine);
  a=mix(a,tissue,leafWet);
  emit+=vec3f(.019,.03,.006)*shine;
  n=perturb(n,p,cut,vec3f(frost.xy+.287*perp*leafWet,1.),.548);

  n=perturb(n,p,uvw,vec3f(scratches(uvw*9.28,3).xy+.472*scratches(uvw*22.86,1).xy,1.),select(.25,.584,crisp));
  roughness=.177+.171*scorched+.102*pastry-.061*pore;metal=.014;
  emit+=vec3f(.017,.011,.005)*(1.-leaf)+a*glancing*.075;
  // Wet translucency in the thin skin, with broken highlights on the crust.
  let glint=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(.372,.768,-.617)))),54.);
  let glaze=ss(.18,.76,grain3+.29*pulp);
  emit+=vec3f(.443,.326,.191)*glint*glaze+vec3f(.033,.026,.014)*glancing*(.28+.74*strata);
  if(crisp){
    let pore3=crumb(bind*vec3f(1033.,1447.,1169.));
    let crumbly=crumb(bind*vec3f(2472.,3288.,2148.));
    let blister=ss(.644,.823,pore3*.713+grit*.163+.167*crumbly);
    let wetGlaze=ss(.468,.753,.322*grain3+.42*crumbly+.359*strata);
    let cookingOil=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(-.711,.574,.681)))),41.);
    emit+=vec3f(.529,.421,.246)*cookingOil*wetGlaze;
    a*=.778+.358*crumbly+.093*grain3;
    a=mix(a,vec3f(.029,.08,.009),ss(.583,.839,.511*strata+.309*cells+.244*grit)*.353);
    a*=1.06-.261*blister-.189*ss(.657,.777,pore3+.113*strata);
    roughness=mix(roughness,.243,ss(.38,.72,pore3)*.592);
    n=perturb(n,p,cut,vec3f(pore3-.5,grain3-.5,1.),.326);
  }
 }else if(kind==141||kind==151){
  let pit=tile(uvw*4.193,5).rgb;
  let black=tile(uvw*1.607,4).g;
  let edge=tile(uvw*2.46,8).g;
  let burner=kind==151;
  let soot=ss(.492,.88,black+.211*pit.g+.482*edge);
  a=i.tint*(.586+.629*black+.521*pit.r);
  a=mix(a,vec3f(.084,.026,.007)+pit*.098,soot*.814);
  a*=select(1.,.732,burner);
  n=perturb(n,p,uvw,scratches(uvw*4.012,5),.316);
  roughness=.361+.218*black+.265*soot;metal=select(.472,.33,burner);
 }else if(kind==143){
  let iron=tile(uvw*4.7,3).g;
  let smudge=tile(uvw*7.376,4).g;
  let silk=tile(uvw*vec2f(1.834,25.94),6).g;
  let patina=ss(.567,.943,smudge+.416*iron);
  a=i.tint*(.736+.484*iron+.172*silk)*(1.-patina*.264);
  n=perturb(n,p,uvw,scratches(uvw*vec2f(1.47,14.293),6),.117);
  roughness=.211+.175*smudge+.116*patina;metal=.748;
 }else if(kind==144||kind==145){
  let table=kind==145;
  let stone=tile(uvw*4.862,8).rgb;
  let garnet=tile(uvw*6.39,3).g;
  let quartz=tile(uvw*8.89,1).g;
  let polished=tile(uvw*.461,4).g;
  let dark=ss(.367,.704,stone.g+.583*garnet);
  let fleck=ss(.576,.775,quartz+.231*stone.g+.317*garnet);
  let chip=ss(.437,.648,.691*flake+.247*cells+.148*tgrain+.141*grit);
  let crystal=ss(.648,.783,.433*tgrain+.359*cells+.349*flake+.122*grit);
  let color=mix(i.tint*(.674+.619*cells+.218*grit),vec3f(.063,.031,.021),chip*.787);
  a=color+vec3f(.393,.357,.316)*crystal+.036*stone;
  let flecked=mix(vec3f(.057,.052,.045),vec3f(.45,.421,.378),.67*flake+.33*grit);
  if(!table){a=mix(a,flecked,.38);}
  roughness=select(.381,.313,table)+.152*polished+.067*garnet;
  metal=.026;n=perturb(n,p,uvw,scratches(uvw*3.877,8),.157);
 }else if(kind==146){
  let grid=rect/.2032;
  let fade=max(fwidth(grid),vec2f(.002));
  let dist=.5-abs(fract(grid+.014)-.5);
  let aa=1.-smoothstep(vec2f(.007)-fade*.42,vec2f(.011)+fade*.53,dist);
  let seam=max(aa.x,aa.y)*invs(.28,.69,max(fade.x,fade.y));
  let stain=tile(uvw*.794,4).g;
  let noise=tile(uvw*1.838,5).g;
  let shade=ss(.171,.641,stain+.342*noise);
  let edge=ss(.31,.639,stain+.274*noise+.31*invs(.221,.714,p.y));
  let variation=noise2(floor(grid+.014))*.065;
  a=i.tint*(.844+variation+.262*noise+.076*shade);
  a=mix(a,vec3f(.253,.142,.074),edge*.427);
  a=mix(a,vec3f(.13,.093,.058),seam*.808);
  n=perturb(n,p,uvw,scratches(uvw*2.713,3),.07+.1*edge);
  metal=.017;roughness=.294+.271*shade+.231*seam;
 }else if(kind==147||kind==153){
  let k=tile(uvw*5.317,1).g;
  let spot=tile(uvw*8.73,5).g;
  a=i.tint*(.911+.119*k+.105*spot);
  roughness=.168+.077*spot+.037*k;
  n=perturb(n,p,uvw,scratches(uvw*3.91,1),.051);
  metal=.039;emit+=.023*a*glancing;
 }else if(kind==150){
  let t=uvw*144.;
  let wave=sin(t.x*6.283185)*sin(t.y*6.283185);
  let attenuation=invs(.129,.718,length(fwidth(t)));
  let straw=tile(uvw*4.752,6).g;
  a=i.tint*(.63+.881*straw+.132*wave*attenuation);
  roughness=.64+.163*straw;
  n=perturb(n,p,uvw,scratches(uvw*7.43,6),.27);
 }else{
  let age=tile(uvw*2.07,5).g;
  a=i.tint*(.807+.233*age);roughness=.711;
 }
 // The same viscous film wraps both the broken skin and the exposed
 // chive leaves. Dye is evaluated once in its lowest pose, using local
 // coordinates so a later change of angle never moves the wet boundary.
 if(part>=100 && (kind==138||kind==139||kind==140) && G.taste.x>.001){
    let first=(part-100)*2;
    let op=mechanisms[first+1];
    if(abs(op.w-37.)<.01){
      let fore=vec3f(-op.z,0.,op.x);
      let rest=i.rest-mechanisms[first].xyz;
      let dipY=rest.y*cos(.6441)-dot(rest,fore)*sin(.6441);
      let height=dipY+.0039*(flake-.591)+.0014*(tgrain-.5);
      let sauce=G.taste.x*invs(-.0114,-.0091,height);
      let slim=radians(4.)*invs(.00014,.0013,abs(height+.01055));
      let seed=ss(.616,.834,.443*flake+.418*tgrain+.197*cells);
      let dense=vec3f(.464,.052,.0039)*(.417+.411*grit+.418*tgrain+.157*flake);
      let redOil=mix(dense,vec3f(.868,.241,.012),.566*seed);
      a=mix(a,redOil,.892*sauce);
      let sparkle=pow(sat(dot(reflect(-vcoat,n),normalize(vec3f(-.519,.538,.664)))),51.);
      emit+=vec3f(.565,.355,.196)*sparkle*sauce;
      roughness=mix(roughness,.138,sauce);
      emit+=sauce*(vec3f(.067,.0032,.0008)+slim*vec3f(.814,.302,.054));
    }
 }
}
