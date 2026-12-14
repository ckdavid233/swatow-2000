if((kind>=79&&kind<=84)||kind==99||kind==101){
   // Subtle forward scattering and a thin continuous coat over the rice starch.
   let cells=tile(site*7.883,3);let wetting=tile(site*2.726,4).r;
   let facing=sat(dot(n,normalU(eye)));
   let rim=pow5(1.-facing);
   let wax=select(.044,.146,kind==79||kind==84||kind==99||kind==101);
   var tint=i.tint*(.747+.395*cells.r+.169*wetting);
   var k=.146;roughness=.218+.103*wetting;metal=.016;
   if(kind==99){
    let cooking=tile(site*5.68,4).r;
    tint*=vec3f(.89,.77,.679)*(.837+.348*cooking);
    k=.061;roughness=.089+.034*cooking;
   }else if(kind==101){
    tint*=vec3f(1.322,1.116,.428);
    k=.146;roughness=.258+.164*cells.r;
   }else if(kind==79){
    let amber=invs(.136,.318,cells.r);
    tint*=vec3f(1.07,1.,.951);
    tint=mix(tint,vec3f(.745,.397,.109),.11*amber);
    k=.073;roughness=.118+.072*wetting;
   }else if(kind==80){
    let fibre=sin(site.y*796.+39.*cells.g+site.x*187.);
    tint=tint*(.936+.181*fibre+.127*cells.r)*vec3f(1.19,.993,.89);
    k=.226;roughness=.164+.096*cells.r;
   }else if(kind==81||kind==82){
    tint=mix(tint,tint*vec3f(1.13,.99,.883),.72*wetting);
    k=.028;roughness=.127;metal=.013;
   }else if(kind==83){k=.273;roughness=.382+.185*wetting;}
   n=perturb(n,p,site*7.469,scratches(site*9.843,3),k);
   let persp=reflect(-normalU(eye),n);
   let ceiling=pow(sat(dot(persp,normalU(vec3f(-.32,.938,.25)))),8.);
   let door=pow(sat(dot(persp,normalU(vec3f(.597,.447,.617)))),5.);
   let bulb=normalU(vec3f(-.25,.847,.536));
   let wide=pow(sat(dot(persp,bulb)),27.);
   let film=pow(sat(dot(persp,bulb)),152.);
   let bright=ss(.957,.99,dot(persp,normalU(vec3f(.216,.766,.608))));
   let soft=(1.-roughness)*(.023+.267*rim+.107*ceiling+.184*door+wide*.178+film*1.147+.339*bright);
   emit=tint*(.114+wax*(1.36-facing))+vec3f(1.,.808,.571)*soft*mix(.578,1.,ss(.112,.41,wetting));
   a=tint;
   if(kind==79||kind==99||kind==101){
      let ellipse=normalU(vec3f(.429,.807,.404));
      let spec=pow(sat(dot(persp,ellipse)),72.);
      let high=pow(sat(dot(persp,normalU(vec3f(.691,.341,.674)))),114.);
      let window=ss(.85,.931,persp.y)*ss(-.42,-.337,persp.x)*invs(.751,.774,persp.x);
      let g=ss(.926,.95,abs(dot(persp,normalU(vec3f(.714,.196,.671)))));
      emit+=vec3f(1.,.917,.723)*(.259*window+spec*.863+high*.683+.056*g)*select(1.,.415,kind==101);
     }
  }else if(kind==85||kind==86||kind==87){
   let smudges=tile(site*vec2f(1.83,1.986),3);
   let crust=tile(site*vec2f(5.691,3.882),4);
   let pits=tile(site*vec2f(4.09,2.19),5);
   let hot=value2(site*5.756+.639)*.39+.23*smudges.r+.34*crust.g+.097*pits.x;
   let burnt=ss(.328,.633,hot);
   let grease=ss(.359,.65,smudges.r*.83+.377*crust.g);
   let rim=pow5(1.-sat(dot(n,normalU(eye))));
   if(kind==85){
    a=i.tint*mix(vec3f(.246,.336,.406),vec3f(1.617,1.323,.975),burnt);
    n=perturb(n,p,site*4.265,scratches(site*5.691,4),.172);
    roughness=.394-.199*grease+.129*burnt;metal=.519;
   }else if(kind==86){
    let runs=tile(site*vec2f(4.121,.671),4).r;
    let sootLine=ss(.361,.69,hot+.216*runs+.183*invs(.36,.791,p.y));
    a*=mix(vec3f(.86,.943,1.03),vec3f(.346,.246,.183),sootLine);
    a=mix(a,vec3f(.096,.041,.017),ss(.553,.75,hot+.207*runs)*.735);
    n=perturb(n,p,site*3.21,scratches(site*vec2f(2.548,1.014),3),.173);
    roughness=.276+.228*sootLine-.083*grease;metal=.488;
   }else{
    a*=vec3f(.927,.761,.507)*(.576+grease*.471);roughness=.214+grease*.159;metal=.066;
   }
   let bounce=reflect(-normalU(eye),n);
   let shine=pow(sat(dot(bounce,normalU(vec3f(.45,.739,.297)))),18.);
   emit=vec3f(1.,.83,.671)*(.124*rim+.32*shine)*(1.-roughness);
  }else if(kind==88){
   let q=site*vec2f(1751.,1163.);
   let weave=sin(q.x+cos(.5*q.y)*1.7)*sin(q.y)*.073;
   a*=vec3f(.772,.722,.668)+weave+.516*tile(site*3.164,4).r;roughness=.826;
   n=perturb(n,p,site*9.82,scratches(site*9.82,3),.344);
  }else if(kind==90||kind==91||kind==92){
   let wash=tile(site*vec2f(.472,.362),3).r;
   let grain=tile(site*vec2f(1.176,.961),4).g;
   let dirt=tile(site*vec2f(3.94,1.723),3).r;
   let grit=tile(site*vec2f(6.1,5.21),3).b;
   let humid=invs(.207,1.67,p.y+.204*grain)*.366;
   let coat=ss(.371,.719,.351*wash+.371*grain+.299*dirt+.242*grit+.224*humid);
   if(kind==90){
    a*=mix(vec3f(.729,.768,.697),vec3f(1.16,1.05,.849),coat);
    n=perturb(n,p,site,scratches(site*2.52,4),.146);
    roughness=.319+.219*grain;
   }else if(kind==91){
    a=i.tint*(.629+.693*grit+.235*grain+.302*wash-.174*coat-humid);
    a=mix(a,vec3f(.097,.087,.053),ss(.472,.763,grain+.096*grit)*.497);
    roughness=.589+.193*wash;
    n=perturb(n,p,site*4.04,scratches(site*4.04,3),.423);
   }else{
    a*=mix(vec3f(1.052,.968,.812),vec3f(.517,.364,.199),coat);
    a*=.781+.459*dirt;roughness=.271+.379*coat;
    n=perturb(n,p,site*1.476,scratches(site*1.476,3),.087);
   }
  }else if(kind==89){
   let line=tile(site*vec2f(1.06,3.189),6);
   let fiber=sin(292.9*site.y+line.x*8.);
   let grain=tile(site*vec2f(3.274,17.443),3).g;
   let soot=tile(site*13.894,5).g;
   a=i.tint*(.533+.851*line.r+.086*fiber+.339*grain+.154*soot);
   roughness=.402+.216*line.g+.119*soot;
   n=perturb(n,p,site,scratches(site*vec2f(1.06,3.189),6),.319);
  }else if(kind==49){
   a*=.566+.811*tile(site*10.,3).r;roughness=.163;metal=.008;
   n=perturb(n,p,site*5.136,scratches(site*5.136,4),.372);
 }else if(kind==36){
   let sheath=tile(site*7.32,3).r;
   let sear=tile(site*8.517,5).g;
   let veins=uv.x*31.3+uv.y*2.86+sin(uv.y*4.73+uv.x*6.)*.53+sear*.19;
   let a1=tile(site*7.,4).r;
   let line=sin(veins*6.283)+.56*sin(veins*21.46+2.);
   let coarse=tile(site*4.136,6).r;
   a*=.851+.569*coarse+.108*line+.45*sear;
   a*=mix(vec3f(.689,.714,.499),vec3f(1.16,1.032,.772),ss(.159,.742,sheath+.61*a1));
   a*=.916+.279*tile(site*3.811,4).g;
   emit=a*vec3f(.133,.144,.093)+vec3f(.076,.075,.052)*pow(sat(dot(reflect(-normalU(eye),n),normalU(vec3f(.31,.79,.238)))),11.);
   n=perturb(n,p,uv,vec3f(sin(veins*6.283),.03,1.),.051);
   n=perturb(n,p,site*10.21,scratches(site*10.46,4),.236);
   let veinwet=ss(.147,.621,tile(site*7.47,4).g+.253*coarse);
   let pin=tile(site*17.,3).g;
   let pearl=ss(.637,.803,pin)*veinwet;
   let refl2=pow(sat(dot(reflect(-normalU(eye),n),normalU(vec3f(.63,.79,-.347)))),28.);
   emit+=vec3f(.62,.543,.419)*refl2*(.173+.251*veinwet+.533*pearl);
   a*=.936-.133*veinwet;
   roughness=.308+.046*line-.117*veinwet-.057*pearl;
 }
 else if(kind==28){a*=.76;roughness=.653;}
 else if(kind==37||kind==38){a*=.784+.674*tile(site*3.1,4).g;roughness=.441;}
