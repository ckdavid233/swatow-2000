// Surface responses for the Nansheng department store.
if(kind==159){
 let tc=tile(uv,layer).rgb;
 let grain=tile(site*1.97,1).g;
 let wash=tile(site*.653,4).g;
 let chips=tile(site*3.73,5).g;
 let edge=abs(fract(uv*2.)-.5);
 let grout=ss(.484,.499,max(edge.x,edge.y)+.004*(grain-.46));
 let nick=ss(.74,.92,chips+.33*grain+.07*wash)*(.34+.66*ss(.38,.49,max(edge.x,edge.y)));
 a=mix(tc*i.tint*(.83+.149*grain+.27*wash),vec3f(.175,.163,.113),max(.82*grout,nick));
 n=perturb(n,p,site,scratches(site*2.71,2),.071);
 metal=.019;
 roughness=.193+.118*grain+.161*wash+.19*nick+.3*grout;
}else if(kind==117){
 let tc=tile(uv,layer).rgb;
 let chip=tile(site*.624,4).g;
 let grime=tile(site*1.238,5).g;
 let noise=tile(site*.943,1).g;
 let damage=ss(.68,.94,grime*.82+.51*noise+.172*chip);
 let seam=abs(fract(uv*4.)-.5);
 let cement=ss(.489,.499,max(seam.x,seam.y));
 let soil=tile(site*.188,3).rgb*.23;
 a=mix(tc*i.tint*(.839+.319*chip+.246*grime),soil,damage*.76);
 a*=1.-.28*cement;
 roughness=.328+.164*chip+.194*noise+.143*damage+.089*cement;
 n=perturb(n,p,site,vec3f(.18*scratches(site*1.92,2).xy+.027*scratches(site*9.8,1).xy,1.),.221);
 metal=.043;
}else if(kind==118){
 let rim=2.*max(abs(uv.x-.5),abs(uv.y-.5));
 let oxidation=tile(site*1.736,5).g;
 let fine=tile(site*6.395,1).g;
 let flake=ss(.956,1.009,rim+.183*(oxidation-.43)+.087*(fine-.45));
 let fogged=.37*ss(.898,.999,rim)*(.52+.79*oxidation);
 let flare=tile(uv*vec2f(.714,1.11),4).g;
 a=mix(vec3f(.834,.888,.843)*(.926+.142*flare-fogged),vec3f(.095,.077,.049),.848*flake);
 metal=.937;roughness=.008;
}else if(kind==119){
 let patina=tile(site*2.14,4).g;
 let thumb=tile(site*6.49,5).g;
 let grain=tile(vec2f(site.x*4.7,site.y*24.2),1).g;
 a=i.tint*(.72+.46*patina+.20*grain);a=mix(a,vec3f(.053,.115,.095),.73*ss(.715,.989,patina+.34*thumb));
 n=perturb(n,p,site,scratches(site*3.017,6),.137);
 metal=.74;roughness=.239+.312*patina+.091*grain;
}else if(kind==120){
 let mini=tile(site*4.023,8).rgb;
 let dust=tile(site*.54,4).g;
 let chip=tile(site*5.51,1).g;
 let fleck=ss(.53,.74,mini.g+.366*chip);
 a=i.tint*(.748+.22*dust+.19*mini.g+.213*chip)+vec3f(.158,.134,.124)*fleck;
 n=perturb(n,p,site,scratches(site*4.268,8),.183);
 roughness=.399+.2*dust+.18*chip;
}else if(kind==121){
 let t=tile(site*3.62,4).g;
 a=i.tint*(.67+.548*t);
 n=perturb(n,p,site,scratches(site*2.28,2),.39);
 emit=a*(.124+.695*G.sun.w+.327*G.climate.z);
 metal=.164;roughness=.193+t*.283;
}else if(kind==122){
 a=i.tint*.51;emit=i.tint*vec3f(1.,.65,.312)*(1.697+G.climate.z);
 roughness=.253;
}else if(kind==123){
 let upper=i.tint.b>i.tint.r;
 let atUpper=G.transit.x>.514;
 let powered=select(.046,1.,upper==atUpper);
 a=vec3f(.063,.028,.019); emit=powered*vec3f(2.72,.382,.074);
 roughness=.134;
}else if(kind==124){
 let edge=tile(site*2.137,4).g;
 a=i.tint*(.548+.55*edge);roughness=.143+.09*edge;metal=.733;
}else if(kind==125){
 // Vertically drawn, brushed steel with hand oil along the two opening edges.
 let du=dot(p.xz,vec2f(-.268373,-.963315));
 let h=p.y-select(0.,4.36*G.transit.x,(i.ids>>21u)>=100u);
 let lines=tile(vec2f(du*15.2,h*.218),1).x;
 let thumb=tile(vec2f(du*1.464,h*.729),4).x;
 let dull=tile(vec2f(du*2.178,h*.98),5).y;
 let reflected=reflect(-normalU(eye),n);
 let stripe=pow(sat(1.-abs(reflected.y-.41)*1.57),8.)+pow(sat(1.-abs(reflected.y+.637)*1.46),7.)*.45;
 roughness=.322+.221*dull+.104*lines;metal=.623;
 a=i.tint*(.75+.358*lines+.187*thumb+.09*dull);
 emit=a*vec3f(1.,.886,.729)*(.104+stripe*.285+.133*sat(reflected.y+.26));
}else if(kind==126){
 let dust=tile(site*3.32,4).g;
 let scratch=tile(site*6.18,1).r;
 a=i.tint*(.814+.306*dust+.161*scratch);
 roughness=.208+.228*dust+.089*scratch;metal=.022;
 n=perturb(n,p,site,scratches(site*4.22,1),.079);
}else if(kind==127){
 let pile=tile(site*23.62,1).r;
 let clump=tile(site*4.57,4).g;
 a=i.tint*(.614+.52*pile+.289*clump);
 roughness=.899;metal=.009;
 emit=a*.131*pow5(1.-sat(abs(dot(n,normalU(eye)))));
 n=perturb(n,p,site,scratches(site*17.39,3),.365);
}else if(kind==128){
 let folds=tile(site*23.62,5).r;
 let flour=tile(site*11.023,4).g;
 a=i.tint*(.806+.743*folds+.221*flour);
 roughness=.133+.218*folds;metal=.421;
 n=perturb(n,p,site,scratches(site*17.39,3),.218);
}else if(kind==129){
 let paper=tile(site*6.215,1).g;
 let oil=tile(site*1.94,4).g;
 a=i.tint*(.8+.42*paper+.174*oil);roughness=.735;
 n=perturb(n,p,site,scratches(site*10.641,1),.129);
}else if(kind==130){
 let fibre=tile(site*8.241,3).g;
 let pleats=pow(abs(sin(uv.y*71.3)),14.);
 let flow=.91+.32*fibre+.07*pleats;
 a=i.tint*(.601+fibre*.531);
 emit=(i.tint*vec3f(.871,.772,.438)+vec3f(.012,.006,.002))*flow*(.228+.677*G.climate.z);
 roughness=.566;metal=.014;
}else if(kind==131){
 let onCall=1.-ss(.74,.95,abs(G.table.y-select(-1.,1.,p.y>4.3)));
 a=i.tint*.477;
 emit=vec3f(.78,.339,.124)*(.089+2.873*onCall);
 roughness=.184;metal=.078;
}
