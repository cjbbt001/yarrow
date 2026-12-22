// These shaders use the same display-referred material colours as the motion study.
export const vertexShader = `
in float surface;
flat out float kind;
out vec3 P,L,N;
out vec2 U;
void main() {
    kind = surface;
    L = position;
    P = (modelMatrix * vec4(position,1.)).xyz;
    N = normalize(mat3(modelMatrix) * normal);
    U = uv;
    gl_Position = projectionMatrix * viewMatrix * vec4(P,1.);
}
`;

// Thin the caster coverage along with the visible meshes during collection.
// A solid shadow under a still invisible tube would make the reset flash.
export const depthShader = `
flat in float kind;
uniform float tubeOpacity, coinOpacity;
void main() {
    float coverage = kind < .5 ? 1. : (kind < 4.5 ? tubeOpacity : coinOpacity);
    if (coverage < 1. && fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00583)))) >= coverage) discard;
    gl_FragColor = vec4(0.);
}
`;

export const fragmentShader = `
in vec3 P,L,N;
in vec2 U;
flat in float kind;
uniform sampler2D obverse, reverseFace, noiseTable;
uniform sampler2D shade;
uniform mat4 modelMatrix, Light;
uniform vec3 eye, ca,cb,cc,tube,lip;
uniform vec3 coinNormals[3];
uniform float nearFocus;
uniform float tubeOpacity, coinOpacity;
float h(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float n(vec2 st) {
    return texture(noiseTable,(st+.5)/256.).r;
}
float grain(vec2 p){
    return .5*n(p)+.26*n(p*2.05)+.14*n(p*4.2)+.1*n(p*9.0);
}
const vec3 sun=normalize(vec3(-.85,.45,1.35));
float shad(vec3 normal){
    vec4 q=Light*vec4(P+.009*normal,1.);
    vec3 s=q.xyz*.5+.5;
    float f=0.;
    if(s.x>.99||s.x<.01||s.y>.99||s.y<.01)return 1.;
    float k=1.573*h(gl_FragCoord.xy);
    mat2 rot=mat2(cos(k),sin(k),-sin(k),cos(k));
    vec2 r=vec2(.0,.35);
    for (int i=0;i<8;i++){
        vec2 st=s.xy+rot*r*.004;
        float z=textureLod(shade,st,0.).r;f+=smoothstep(-.00025,.00035,z-s.z+.00036);
        r=mat2(-.737,.675,-.675,-.737)*r*1.16;
    }
    return f/8.;
}

float contact(vec3 c, float radius) {
    if(c.z>8.)return 1.;
    float z=max(0., c.z-.073);
    float d=length(P.xy - c.xy);
    float inner=1.-smoothstep(.92*radius,1.06*radius+.23*z,d);
    float outer=1.-smoothstep(.90*radius,1.42*radius+.5*z,d);
    return 1.-(.49*inner+.22*outer)/(1.+3.*z);
}
// Project each rising disc down to the wood. A low grazing angle gives
// an ellipse, while increasing height spreads the edges of its shadow.
float discShadow(vec3 c, vec3 axis) {
    if (c.z>8. || c.z<.11) return 1.;
    vec2 q=P.xy-c.xy+c.z*sun.xy/sun.z;
    float alignment=dot(axis,sun);
    float u=dot(axis.xy,q)*alignment/max(.008,alignment*alignment);
    float distanceToCentre=length(vec3(q,0.)-sun*u);
    float softness=.082+.18*c.z;
    float dark=1.-smoothstep(1.04-softness,1.04+softness,distanceToCentre);
    return 1.-dark*(.95-.22*c.z)*smoothstep(.12,.41,c.z)*smoothstep(.04,.24,abs(alignment));
}
// A broad window casts a penumbra that widens over the length of the bamboo.
float lightOnTray(float otherShadow) {
    if(tube.z>8.)return otherShadow;
    vec2 a=tube.xy-tube.z*sun.xy/sun.z;
    vec2 b=lip.xy-lip.z*sun.xy/sun.z;
    vec2 ab=b-a;
    float t=clamp(dot(P.xy-a,ab)/max(.001,dot(ab,ab)),0.,1.);
    float d=length(P.xy-mix(a,b,t));
    float width=.19+.243*max(0.,mix(tube.z,lip.z,t));
    float shadow=1.-smoothstep(1.58-width,1.58+width,d);
    return mix(1.-shadow*tubeOpacity*.88,otherShadow,smoothstep(1.64,1.64+width,d));
}
float stamp(vec2 p,float lod) {
    return L.z > 0. ? textureLod(obverse,p,lod).r : textureLod(reverseFace,p,lod).r;
}
float bell(float x,float width){
    return exp(-x*x/(width*width));
}
void main(){
    vec3 norm=normalize(N);
    vec3 val;
    vec3 key=vec3(1.,.925,.77);
    float visibility=shad(norm);
    float leaf=smoothstep(.27,.77,grain(P.xy*.45+P.z*vec2(.31,-.26)));
    float dither=.005*(h(gl_FragCoord.xy)-.5);

    if (kind<.5) {
        // Oil-finished wood. Annual rings turn over the lip of the carved tray.
        vec2 v=L.xy;
        float height=L.z;
        float x=v.x+.55*height;
        float y=v.y+.083*x+.12*sin(x*.66+v.y*.39)+height*.55;
        // Growth curves open into a knot towards the turned edge.
        vec2 knot=vec2(x+3.95,y-.65);
        float curl=exp(-dot(knot*knot,vec2(.22,2.)));
        y+=.21*curl*sin(knot.y*3.9);
        y+=.155*(grain(vec2(x*.33,y*.59))-.5);
        float growth=y*11.+2.1*grain(vec2(x*.25,y*.73));
        float ring=sin(growth*3.+2.*sin(growth*.49));
        float fibres=grain(vec2(x*.88,growth*6.1));
        float pore=smoothstep(.64,.86,n(vec2(x*2.1,growth*8.9)));
        float streak=grain(vec2(x*.25,growth*.46));
        float wash=grain(vec2(x*.16,growth*.14));
        float timber=.625+.28*(streak-.5)+.33*(wash-.5)+.215*(fibres-.5)+.033*ring-.066*pore;
        timber-=.05*pow(max(0.,ring),6.)+.091*curl*bell(knot.y,.41);
        vec3 base=mix(vec3(.487,.268,.149),vec3(.997,.84,.669),timber);
        vec2 q=abs(v/vec2(5.12,3.85));
        float d=pow(pow(q.x,3.5)+pow(q.y,3.5),1./3.5);
        norm=normalize(norm+vec3(0.,(fibres-.5)*.052,0.));
        float nz=clamp(norm.z,0.,1.);
        float top=lightOnTray(visibility);
        float coins=discShadow(ca,coinNormals[0])*discShadow(cb,coinNormals[1])*discShadow(cc,coinNormals[2]);
        top=min(top,mix(1.,coins,coinOpacity));
        // A diffuse shadow falls across one corner of the tray.
        float branch=bell(v.y+.61*v.x-2.6+.06*v.x*v.x,.81);
        float shade=branch*smoothstep(.17,.84,leaf)*smoothstep(-1.,2.7,v.x);
        top*=1.-.31*shade;
        float falloff=1.-smoothstep(-4.,6.,v.x-v.y*.71);
        float recess=1.-.127*bell(d-.895,.054)-.065*smoothstep(.61,.91,d);
        float under=1.-.37*(1.-smoothstep(-.35,.09,height));
        float ao=mix(1.,contact(tube,1.64),tubeOpacity);
        ao*=mix(1.,contact(ca,1.04)*contact(cb,1.04)*contact(cc,1.04),coinOpacity);
        float direct=clamp(dot(norm,sun),0.,1.)*top;
        val=base*(vec3(.55,.495,.465)+.16*nz+direct*key*(.32+.212*falloff+.065*leaf));
        val+=vec3(.045,.051,.057)*falloff*nz*top;
        val*=1.-.094*shade;
        val+=vec3(.014,.007,.003)*(1.-nz)*n(vec2(x*8.,y*66.));
        vec3 r=reflect(-eye,norm);
        float sheen=pow(max(0.,dot(r,sun)),17.)*.17+
            pow(max(0.,dot(r,normalize(vec3(.21,.67,.72)))),37.)*.105;
        val+=key*(sheen+.122*bell(d-.978,.010)*(.54+.46*falloff))*top;
        val*=ao*recess*under;
        // Let the background fall out of focus as the bamboo comes forward.
        if (nearFocus>0.) {
            vec3 defocused=mix(vec3(.93,.845,.724), vec3(.977,.912,.824),falloff);
            val=mix(val,defocused,.49*nearFocus);
        }
    } else if (kind<4.5) {
        // The hard outer skin has long silky fibres which bunch near each node.
        float y=U.y;
        float node=1.-smoothstep(.07,.34,abs(y-.53));
        float x=U.x*9.93+.014*sin(y*1.49+U.x*14.);
        float mottling=grain(vec2(x*3.6,y*.87));
        float tangle=grain(vec2(x*9.,y*17.));
        float strand=x+.018*(mottling-.51)+.06*node*(tangle-.5);
        float broad=grain(vec2(strand*7.,y*1.24));
        float silk=grain(vec2(strand*52.,y*2.7));
        float thread=n(vec2(strand*149.,y*5.));
        float thin=n(vec2(strand*103.,y*1.3));
        float scratch=smoothstep(.72,.927,thin)*smoothstep(.34,.65,mottling);
        float flow=.204*(broad-.52)+.176*(silk-.5)+.061*(thread-.5)-.088*scratch;
        float bundle=1.-smoothstep(.08,.225,silk);
        float spots=1.-smoothstep(.136,.235,grain(vec2(x*12.,y*7.)+1.57));
        float fleck=1.-smoothstep(.09,.285,grain(vec2(strand*17.,y*12.)+2.43));
        float line=1.-smoothstep(.07,.25,thin);
        float shade=1.49*flow+.586*(mottling-.5);
        vec3 base=mix(vec3(.508,.23,.043),vec3(1.,.853,.503),.575+shade);
        float bark=grain(vec2(x*24.,y*21.+tangle*6.));
        float coarse=1.+(.35*(bark-.5)+.26*(tangle-.5))*node;
        base*=coarse*(1.-.55*spots-.16*bundle-.094*line-.43*fleck*line);
        base*=1.-.42*bell(y-.516,.041)-.26*bell(y-.684,.061);
        base*=1.-.32*bell(y-.529+.014*(tangle-.5),.013)-.054*bell(y-.216,.27);
        base*=1.-.31*bell(y-1.066,.125)-.096*bell(y-.90,.37);
        base*=1.-.13*bell(y-3.286,1.15)+.14*bell(y-3.58,.228);
        base+=vec3(.092,.085,.029)*bell(y-.618,.031)*(.5+bark);
        vec3 tangent=normalize(mat3(modelMatrix)*vec3(-L.y,L.x,0.));
        norm=normalize(norm+tangent*((silk-.5)*.11+(thread-.5)*.028+node*.097*(bark-.5)));
        float gloss=1.;
        float occlusion=.72+.28*smoothstep(.0,.50,P.z);
        if (kind>1.5 && kind<2.5) {
            // The broken cross-section follows the curve of the cut.
            float radius=length(L.xy);
            float pores=grain(L.xy*66.2+vec2(silk,broad)*.53);
            vec2 grid=vec2(x*28.,radius*20.);
            vec2 jitter=vec2(n(floor(grid)),n(floor(grid)+9.32))-.5;
            vec2 cell=fract(grid)-.5+.58*jitter;
            float canals=mix(1.-smoothstep(.05,.26,length(cell)),.11,smoothstep(.36,1.1,length(fwidth(grid))));
            float ring=smoothstep(1.27,1.53,radius);
            float vascular=smoothstep(.60,.84,pores);
            float cut=.644+.18*(pores-.5)+.16*(mottling-.5)-.43*vascular-.51*canals*ring;
            cut+=.168*bell(radius-1.31,.085)-.193*bell(radius-1.554,.021);
            base=mix(vec3(.52,.316,.161),vec3(1.,.9,.656),cut);
            gloss=.73;
        } else if (kind>2.5 && kind<3.5) {
            base=mix(vec3(.397,.177,.052),vec3(.93,.725,.41),.53+shade);
            occlusion*=.088+.894*pow(smoothstep(.56,3.88,y),2.49);
            gloss=.058;
        } else if (kind>3.5) {
            float twist=x*112.+y*84.;
            float turn=cos(twist)*(1.-smoothstep(2.,7.,fwidth(twist)));
            float weft=cos(x*170.-y*130.)*(1.-smoothstep(1.,5.,fwidth(twist)));
            base=mix(vec3(.173,.031,.018),vec3(.715,.272,.117),.425+.278*turn+.113*weft+.32*(tangle-.5));
            gloss=.39;
        }
        float nx=norm.x, ny=norm.y;
        float side=(1.-smoothstep(-.86,-.26,ny));
        float spot=bell(nx+.51,.217)*side;
        float direct=max(0.,dot(norm,sun))*visibility;
        float sky=clamp(.5+.5*norm.z,0.,1.);
        vec3 gradient=vec3(.476,.386,.315)+vec3(.213,.238,.296)*sky;
        gradient+=vec3(.208,.225,.207)*side*(1.-smoothstep(-.8,.45,nx));
        gradient+=vec3(.286,.212,.137)*smoothstep(.32,.95,nx);
        gradient+=key*direct*(.486+.093*leaf);
        val=base*gradient;
        val+=gloss*vec3(.148,.101,.058)*bell(y-1.56,.97)*side;
        vec3 r=reflect(-eye,norm);
        float rim=pow(1.-clamp(dot(eye,norm),0.,1.),3.);
        float window=pow(max(0.,dot(r,sun)),20.)*visibility;
        float silkLight=spot*(.195+.085*(thread-.5)+.085*(silk-.5));
        silkLight+=side*.048*bell(nx+.49,.044)*(.775+.48*thread);
        silkLight*=.54+.52*smoothstep(.44,3.36,y);
        val+=gloss*(vec3(.98,.897,.752)*(silkLight+.095*rim+.36*window));
        val+=gloss*vec3(.198,.144,.079)*bell(nx-.85,.106)*side;
        val*=occlusion;
        val+=gloss*.112*bell(y-3.728,.021)*vec3(.98,.801,.553);
    } else {
        // The dull patina survives in the recesses. Polished high spots
        // reflect the open window and the warm timber under the coins.
        vec2 p=L.xy/1.046;
        float r=length(p);
        float box=max(abs(L.x),abs(L.y));
        float face=sign(L.z);
        vec2 u=vec2(p.x*face,-p.y)*.5+.5;
        float pixel=length(fwidth(u));
        float lod=clamp(log2(max(.001,pixel)*175.),.20,3.);
        vec2 offset=(kind-5.)*vec2(11.2,6.1);
        float age=grain(p*5.2+L.z*11.+offset);
        float dust=grain(p*103.+offset);
        float tarnish=grain(p*28.+dust*.45+offset);
        float dent=smoothstep(.631,.775,.49*dust+.51*tarnish);
        float rim=max(smoothstep(.741,.796,r),1.-smoothstep(.279,.317,box));
        float etch=0., recess=1.;
        if(r<.79 && box>.277){
            u+=.0025*vec2(tarnish-.5,dust-.5);
            etch=stamp(u,lod);
            vec2 e=vec2(max(.0034,pixel*.175),0.);
            vec2 slope=vec2(face*(stamp(u+e,lod)-stamp(u-e,lod)),stamp(u-e.yx,lod)-stamp(u+e.yx,lod));
            norm=normalize(norm-mat3(modelMatrix)*vec3(slope*1.1,0.));
            float side=stamp(u+vec2(-face,-1.)*.006,lod);
            recess*=1.-.57*(1.-etch)*side;
        }
        float high=max(rim,etch);
        float flank=bell(r-.974,.012)*.15-.20*bell(r-.931,.014);
        float grainpat=grain(vec2(r*184.,atan(L.y,L.x)*3.));
        float oxide=1.-smoothstep(.318,.488,.46*age+.32*tarnish+.22*dust);
        float glint=clamp(.20+.466*high+.52*(age-.5)+.431*(tarnish-.5)+
           .18*(dust-.5)+.20*(grainpat-.5)-.406*dent+.33*flank,0.,1.);
        vec3 metal=mix(vec3(.176,.113,.042),vec3(.849,.661,.416),glint);
        metal=mix(metal,vec3(.113,.268,.237),oxide*(1.-.638*high));
        vec3 bump=vec3((dust-.5)*.217,(n(p*151.)-.5)*.115,0.);
        norm=normalize(norm+mat3(modelMatrix)*bump);
        vec3 reflectDir=reflect(-eye,norm);
        float spec=clamp(dot(reflectDir,sun),0.,1.);
        float softBox=pow(max(0.,dot(reflectDir,normalize(vec3(.127,.696,.706)))),40.);
        vec2 planar=(mat3(modelMatrix)*vec3(p,0.)).xy;
        float band=bell(planar.x-.38*planar.y+.61,.25);
        float streak=bell(planar.x+.48*planar.y-.82,.26);
        float highlight=(.074+.27*band+.134*streak)*high;
        float sunlit=clamp(dot(norm,sun),0.,1.)*visibility;
        val=metal*(vec3(.659,.596,.536)+.133*norm.z+key*.351*sunlit);
        val+=vec3(.162,.131,.099)*etch*(1.-.51*dent);
        val+=vec3(.125,.101,.075)*rim*(.65+.31*band)*(1.-visibility);
        val+=key*(.047+highlight)*(.57+.43*softBox)*(1.-.8*oxide)*(.32+.68*visibility);
        val+=vec3(1.,.867,.622)*(.6*pow(spec,30.)+.26*pow(spec,6.))*(.45+.55*high)*visibility;
        float inner=1.-.32*bell(r-.738,.053)-.24*bell(box-.317,.035);
        val*=recess*inner*(.438+.562*smoothstep(.005,.106,P.z));
    }
    val=mix(val,vec3(dot(val,vec3(.203,.706,.091))),.094);
    float opacity=kind<.5 ? 1. : (kind<4.5 ? tubeOpacity : coinOpacity);
    gl_FragColor=vec4(clamp(val+dither,0.,1.),opacity);
}
`;
