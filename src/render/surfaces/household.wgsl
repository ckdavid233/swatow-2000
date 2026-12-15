if(kind==112){
    let delta=p.xz-vec2f(24.474,-1.65);
    let board=vec2f(dot(delta,vec2f(.410,-.912)),dot(delta,vec2f(.912,.41)));
    let rack=floor(board.y/.177+.5);
    let wave=value2(vec2f(board.x*3.16,board.y*7.47+rack*7.991));
    let grain=vec2f(board.x*.824+17.824*rack,board.y*8.482+.093*sin(board.x*9.1+rack)+.157*wave);
    let wood=tile(grain,6).rgb;
    let split=tile(grain*vec2f(1.32,3.09),3).r;
    let pore=tile(board*vec2f(7.8,23.7),4).g;
    let worn=tile(board*vec2f(2.452,4.1),5).g;
    let cup1=abs(distance(board,vec2f(.331,-.163))-.0546+.00183*split);
    let cup2=abs(distance(board,vec2f(-.518,.314))-.0612-.00273*split);
    let tea=invs(.0018,.0069,min(cup1,cup2))*ss(.113,.59,worn);
    let scrape=invs(.023,.095,pore)*ss(.127,.269,split);
    let stain=ss(.39,.711,pore+.315*wave+.217*worn);
    a=i.tint*(.547+.134*wave+.671*wood.r+.258*split+.194*worn);
    a*=vec3f(1.16,.92,.81)*(.942+.152*noise2(vec2f(rack,7.14)));
    a=mix(a,vec3f(.454,.252,.119),.357*scrape+.11*stain);
    a*=1.-.385*tea;
    n=perturb(n,p,grain,scratches(grain,6),.141);
    roughness=.352+.248*stain+.136*split-.127*tea;
    let shade=groundContact(p);a*=shade;diffuse.x*=.29+.71*shade;
   }else if(kind==114){
    let strand=sin((site.y*114.+site.x*176.)*6.283+1.21*sin(site.y*124.));
    let fibres=tile(site*21.461,3).r;
    let worn=tile(site*8.672,4).g;
    a=i.tint*(.53+.517*fibres+.533*worn+.108*strand);
    n=perturb(n,p,site*8.,scratches(site*24.112,3),.146);
    roughness=.466+.28*fibres;metal=.013;
  }else if(kind==113){
    // Each tiny bead progresses from a blister to a broken ring with its
    // own period. The oil is confined to the shallow meniscus inside the wok.
    let uv0=p.xz*123.;
    let cell=floor(uv0);
    let phase=fract(time()*(2.72+2.41*noise2(cell+.83))+noise2(cell+2.54));
    let q=fract(uv0)-.5+.43*(vec2f(noise2(cell),noise2(cell+7.1))-.5);
    let d=length(q);
    let bud=(.183+.162*noise2(cell))*sqrt(phase);
    let edge=invs(.013,.09,abs(d-bud))*ss(.014,.265,phase)*invs(.737,1.,phase);
    let ripple=tile(site*7.017,5).g;
    let oil=normalU(vec3f(q.x*edge*2.81,.85,q.y*edge*2.81));
    n=normalU(n+.48*(oil-vec3f(0.,1.,0.)));
    a=i.tint*(.716+.663*ripple);
    let glint=pow(sat(dot(reflect(-normalU(eye),n),normalU(vec3f(.195,.751,.468)))),35.);
    emit=vec3f(1.,.724,.377)*(.094*edge+.058*edge*ripple+1.12*glint);
    roughness=.149+edge*.164;metal=.047;
  }else if(kind==158){
    // Hand-tinted tissue. One warm bulb shines between rather than
    // through the hoops. Grazing edges retain the carmine dye.
    let soft=sat(abs(dot(n,normalU(eye))));
    let ribs=ss(.452,.5,abs(fract(12.*uv.x)-.5));
    let fold=sin(uv.x*747.32+.73*sin(uv.y*39.127)+sin(uv.x*36.));
    let thread=tile(uv*vec2f(1.87,2.82),4).g;
    let grain=tile(uv*vec2f(4.827,7.212),3).g;
    let thin=.453+.496*thread+.427*grain+.057*fold;
    let axial=sat(sin(3.14159265*uv.x));
    let hot=(.098+.982*soft*soft)*(.269+.756*axial);
    a=i.tint*(.366+.183*thread+.091*grain-.127*ribs);
    let lightHue=mix(i.tint*vec3f(.792,.533,.478),vec3f(1.,.316,.037),hot*.739);
    let shade=.904-.298*ribs+.006*sin(4.122*time());
    emit=lightHue*shade*thin*(.106+1.124*hot)*max(.103,G.climate.z);
    n=perturb(n,p,uv,vec3f(.038*fold,.028*grain,1.),.952);
    roughness=.781;
  }else if(kind==106){
    let layer=tile(site*3.516,4);
    let grain=tile(site*8.7,3).g;
    let soft=sat(abs(dot(n,normalU(eye))));
    let paper=(.71+.381*grain+.39*layer.r)*(.751+.439*soft);
    a=i.tint*paper;
    let pulse=1.12+.013*sin(time()*3.05)+.011*cos(time()*8.54);
    emit=a*vec3f(1.572,1.027,.547)*pulse*max(.128,G.climate.z);
    n=perturb(n,p,site*7.619,scratches(site*7.619,3),.152);roughness=.691;
  }else if(kind==107){
    let spot=tile(site*9.048,4).r;
    let bloom=tile(site*3.425,3).g;
    let grove=tile(site*16.476,5);
    let pore=value2(vec2f(p.x+p.y*.272,p.z-p.y*.531)*547.6);
    let variation=value2(vec2f(p.x+p.y*.49,p.z-p.y*.49)*32.1);
    let speckle=ss(.281,.568,grove.g+.326*spot);
    let mature=ss(.184,.554,bloom+.533*spot);
    a=i.tint*mix(vec3f(1.17,1.,.737),vec3f(.689,.756,.717),mature);
    a*=vec3f(1.11,.969,.832)*(.982+.251*bloom-.179*speckle);
    n=perturb(n,p,site*10.41,scratches(site*11.212,3),.544);
    a*=.882+.154*variation+.126*pore;
    a=mix(a,a*vec3f(.657,.592,.442),.446*ss(.824,.946,pore));
    n=perturb(n,p,site,vec3f(pore-.446,variation-.692,1.),.137);
    roughness=.317+.209*spot+.09*pore;metal=.008;
    emit=a*.074;
  }else if(kind==108){
    let skin=tile(site*7.761,6).rgb;
    let grain=tile(site*9.41,3).r;
    let groove=sin(uv.y*104.+.597*cos(uv.x*15.)+4.41*skin.g);
    a=i.tint*(.654+skin*1.443+.385*grain+.271*groove);
    n=perturb(n,p,site*9.156,scratches(site*9.156,4),.623);
    roughness=.682+.317*grain;
  }else if(kind==109){
    let crust=tile(site*5.413,4).r;
    let thin=tile(site*8.867,3).r;
    let shards=tile(site*19.21,5).r;
    let flaky=ss(.343,.739,crust*.595+.66*shards+.24*thin);
    a=i.tint*mix(vec3f(1.167,1.361,1.416),vec3f(.816,.641,.526),flaky)*(.898+.542*thin);
    roughness=.351+.097*flaky;metal=.008;
    n=perturb(n,p,site*11.16,scratches(site*11.16,4),.466);
    emit=.064*a;
  }else if(kind==110){
    let view=normalU(eye);
    let wax=pow(1.-sat(dot(n,view)),4.);
    let shine=pow(sat(dot(reflect(-view,n),normalU(vec3f(-.347,.864,.167)))),18.);
    a*=vec3f(.443,.396,.12);
    emit=.117*a+vec3f(1.,.771,.516)*(shine*1.86+.382*wax);
    roughness=.084;metal=.084;
  }else if(kind==116){
    let lime=tile(site*vec2f(.46,.27),3);
    let pock=tile(site*vec2f(.8,.91),4).r;
    let base=tile(site*.283,5).g;
    let wash=tile(site*vec2f(.814,.116),4).g;
    let edge=invs(4.68,4.984,p.y);
    let mark=ss(.523,.628,.45*pock+.39*base+.16*wash);
    a=i.tint*(.788+lime.r*.39+.207*base-.22*edge);
    a=mix(a,a*vec3f(.58,.554,.489),mark*.74);
    n=perturb(n,p,site*.74,scratches(site*.74,3),.224);roughness=.844;
   }else if(kind==115){
   // Behind a convex glass tube: a moving moonrise with analogue line scan.
   let q=(uv-vec2f(.5))*vec2f(1.334,1.);
   let wake=ss(.04,.91,G.shutter.z);
   let scan=.923+.077*sin(uv.y*898.71)+.034*sin(uv.y*61.+time()*91.);
   let lunar=vec2f(.278+.053*cos(time()*.32),.242+.029*sin(time()*.53));
   let waterline=-.078;
   let ripple=.024*sin(q.y*241.+time()*1.27)+.036*sin(q.y*361.+time()*2.14);
   let px=q.x+select(0.,ripple,q.y<waterline);
   let pm=vec2f(px,waterline+abs(q.y-waterline));
   let crest=waterline+.056+.107*sin(pm.x*6.+.98)+.057*sin(17.*pm.x-.046*time())+.044*cos(31.*pm.x-.134*time());
   let sky=mix(vec3f(.73,.299,.151),vec3f(.038,.132,.367),ss(-.122,.492,pm.y));
   var prog=mix(sky,vec3f(1.,.812,.376),invs(.109,.121,distance(pm,lunar)));
   prog=mix(prog,vec3f(.092,.101,.191),invs(crest-.011,crest+.005,pm.y));
   prog*=select(1.,.67+ripple*3.,q.y<waterline);
   let grain=fract(sin(dot(floor(uv*vec2f(211.,134.)),vec2f(52.38,75.33))+floor(time()*24.))*4229.53);
   let feedback=G.shutter.w;
   let picture=mix(prog,vec3f(.051+.43*grain),feedback);
   let line=ss(.003,.773,G.shutter.z)*invs(max(.001,.51*wake),max(.012,.59*wake),abs(q.y));
   a=vec3f(.021,.029,.032)+vec3f(.035,.037,.039)*pow(1.-sat(dot(n,normalU(eye))),1.9);
   emit=picture*scan*line*(1.-.44*dot(q,q))*1.286;roughness=.117;metal=.265;
  }else if(kind==111){
    let weave=tile(site*6.127,3).r;
    a*=.719+.72*weave;roughness=.881;
    n=perturb(n,p,site,scratches(site*6.127,3),.142);
  }else if(kind==102){
    let st=uv-vec2f(.5);let edge=abs(st.y);
    let yellow=tile(site*7.88,4).r;
    let vein=ss(.87,.96,abs(sin(uv.x*39.27-abs(st.y)*5.14)));
    a=i.tint*(.53+2.11*yellow+.156*vein+.242*invs(.005,.029,edge));
    a*=mix(vec3f(1.),vec3f(.46,.367,.294),ss(.29,.487,edge));
    roughness=.576-.298*fwet;
   }else if(kind==103||kind==105){
    let pits=tile(site*vec2f(2.842,3.617),4).r;
    let grit=tile(site*1.423,5).g;
    let rust=ss(.229,.536,grit+.78*pits);
    a=mix(i.tint,vec3f(.129,.074,.032),rust*.678)*(.487+1.212*grit);
    n=perturb(n,p,site*3.792,scratches(site*3.792,4),.547);
    roughness=.622-.317*fwet+.14*rust;metal=select(.27,.037,kind==105);
   }else if(kind==104){
    let stain=tile(site*4.07,4).r;
    a=i.tint*(.446+1.471*stain);
    n=perturb(n,p,site*2.6,scratches(site*2.6,4),.37);
    roughness=.927-.237*fwet;
  }else if(kind==98){
   let tooth=tile(site*6.831,3).r;
   a*=.829+.339*tooth;
   n=perturb(n,p,site*6.2,scratches(site*6.2,3),.111);roughness=.867;
  }else if(kind==100){
   let glass=tile(site*7.335,3);let meal=tile(site*14.19,5);
   let edge=ss(.625,.979,uv.y);
   let oil=ss(.181,.626,glass.b+.482*meal.g);
   let scorch=ss(.221,.626,meal.g+.623*glass.r+.326*edge);
   a=mix(i.tint*vec3f(1.212,1.149,.863),vec3f(.214,.067,.019),scorch)*(.84+.417*glass.g);
   n=perturb(n,p,site*11.091,scratches(site*9.216,3),.529);
   roughness=.381-.214*oil;
   let refl=sat(dot(reflect(-normalU(eye),n),normalU(vec3f(-.31,.822,.44))));
   emit=a*.086+vec3f(1.,.734,.407)*pow(refl,35.)*.578*oil;
  }
