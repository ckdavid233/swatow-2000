if(kind==96||kind==97){
   let clean=tile(rect*.781,8).rgb;
   let pock=tile(rect*vec2f(1.113,1.319),4).rgb;
   let wash=tile(site*vec2f(.316,.104),3).r;
   let stain=tile(site*vec2f(.514,.323),5).r;
   let drips=tile(site*vec2f(1.82,.137),4).g;
   let grime=invs(.143,.521,.32*wash+.34*stain+.421*drips+.212*pock.r);
   let line=invs(.147,1.327,p.y)+.276*ss(10.425,10.799,p.y);
   let warm=mix(vec3f(1.031,.985,.976),vec3f(.468,.412,.341),sat(.596*grime+.516*line+.178*pock.r));
   a=i.tint*warm*(.604+.285*pock+.731*clean+.296*wash);
   let amt=select(.914,.585,kind==97);
   let nm=scratches(rect*.781,8)*amt+scratches(rect*.616,4)*(1.-amt);
   n=perturb(n,p,rect*.781,nm,select(.467,.216,kind==97));
   if(kind==96){a*=.639+.572*tile(rect*4.85,3).r;}
   roughness=.689+.231*grime-.243*fwet*sat(n.y);
  }else if(kind>=93&&kind<=95){
   let paint=tile(uv,layer);
   if(kind==95&&(G.tales.y<.47||paint.a<.461)){discard;}
   let fiber=tile(site*vec2f(4.127,2.141),3).g;
   let moisture=tile(site*.776,4).r;
   let fox=tile(site*1.73,5).r;
   let stain=ss(.24,.676,.28*moisture+.336*fox+.414*fiber);
   a=i.tint*paint.rgb*(.888+.323*fiber);
   if(kind==93){
     let rub=invs(.068,.196,fox+.073*moisture);
     a=mix(a,vec3f(.781,.621,.412),.067+.363*rub);
     a*=mix(vec3f(1.,.958,.921),vec3f(.467,.383,.276),stain);
     n=perturb(n,p,site*3.491,scratches(site*3.491,3),.127);roughness=.873;
   }else{
     a*=vec3f(1.,.98,.961)*(1.-.24*stain);
     // Matte postcard, warm unbleached fibres and ragged absorbent ink.
     // Suppress the white highlight of a glazed shop sign on horizontal paper.
     if(G.table.x==12.){
        a=pow(max(a,vec3f(.0005)),vec3f(1.128))*vec3f(.521,.48,.422);
        metal=.0;
     }
     n=perturb(n,p,site*21.1,scratches(site*21.1,3),.067);roughness=.678;
   }
  }else if(kind==60){
  let speck=tile(rect*1.137,8).rgb;
  let marble=tile(rect*.424,8).rgb;
  let age=tile(site*.326,4).r;
  let moss=tile(site*.87,5).g;
  let run=tile(vec2f(rect.x*.657,rect.y*.129),3).g;
  let tide=ss(.21,.65,age+.37*moss+.133*run);
  let soiled=invs(.061,.683,p.y)*.532+invs(.03,.116,moss)*.181;
  let ground=1.-ss(.267,1.47,p.y);
  let wet=fwet*(.48+.31*max(0.,n.y))*(.18+.82*ss(1.96,4.36,length(p.xz)));
  a=i.tint*(.566+1.36*marble+.979*speck)*(.766+.229*tide+.191*run);
  a*=mix(vec3f(1.),vec3f(.45,.483,.424),sat(.855*soiled+ground*(.183+.69*age)));
  a*=1.-wet*.283;
  let micro=scratches(site*.912,8)*.68+scratches(site*1.854,8)*.332;
  n=perturb(n,p,site*.915,micro,.39);
  roughness=.672+.12*age-.339*wet;metal=.018;
 }else if(kind==61){
  let hue=tile(site*.445,7).rgb;
  let abrasion=tile(site*.973,4).r;
  let crack=tile(site*.807,5).r;
  let washed=tile(vec2f(rect.x*.764,rect.y*.117),3).r;
  let thumb=invs(.06,.25,abs(p.y-2.239))*.081;
  let chalk=ss(.697,.847,.847-1.638*crack-.372*abrasion+thumb);
  a=i.tint*(vec3f(.665)+hue*vec3f(.771,1.88,2.31))*(.69+.44*abrasion+.329*washed);
  a=mix(a,vec3f(.275,.197,.145)*(.637+washed),.637*chalk);
  let condense=fwet*(.96-.537*invs(3.81,4.21,length(p.xz)));
  roughness=.575+.31*abrasion-.171*condense;
  n=perturb(n,p,site*.678,scratches(site*.678,7),.308);
 }else if(kind==62){
  let dust=tile(site*.817,3).rgb;
  a=i.tint*(.618+dust*1.086);
  roughness=.652-.161*fwet;metal=.161;
 }else if(kind==63){
  let q=uv*2.-1.;let r=length(q);
  let angle=atan2(q.y,q.x);
  let edge=ss(.69,.739,r)*invs(.756,.818,r)+ss(.875,.918,r);
  let crest=ss(.194,.276,r)*invs(.357,.521,r)*(.5+.5*cos(7.*angle));
  let relief=crest+edge+invs(.126,.167,r);
  let wear=tile(site*2.48,3).rgb;
  a=i.tint*(.679+.84*wear)*(.713+.337*relief);
  roughness=.41-.174*fwet+.043*edge;metal=.092;
  n=perturb(n,p,uv,vec3f(q*.297*relief,1.),.921);
 }
