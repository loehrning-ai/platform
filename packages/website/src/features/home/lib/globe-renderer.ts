import { GLOBE_VIEW, subsolarPoint } from "./day";

/**
 * Draws the relief globe with its day and night side into a canvas. One
 * triangle and one fragment shader, no 3D library. It draws when asked and
 * never on its own, so an idle page costs nothing.
 */

const VERTEX = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform vec2 uCentre;uniform float uRadius,uLon,uLat,uWidth;uniform vec3 uSun;
uniform sampler2D uRelief,uLights;out vec4 o;
const float PI=3.14159265;
float H(vec2 uv,float l){return clamp((textureLod(uRelief,uv,l).r-.533)/.467,0.,1.);}
void main(){
  vec2 p=(gl_FragCoord.xy-uCentre)/uRadius;float r=length(p),aa=1.5/uRadius;
  if(r>1.+aa){o=vec4(0.);return;}
  float z=sqrt(max(1.-r*r,1e-4)),cl=cos(uLat),sl=sin(uLat);
  vec3 v=vec3(p.x,p.y*cl+z*sl,z*cl-p.y*sl);
  float lat=asin(clamp(v.y,-1.,1.)),lon=uLon+atan(v.x,v.z);
  vec3 P=vec3(cos(lat)*cos(lon),cos(lat)*sin(lon),sin(lat));
  vec2 uv=vec2(fract(lon/(2.*PI)+.5),.5-lat/PI);
  float lod=max(0.,log2(uWidth/(2.*PI*uRadius)/max(z,.16)));
  vec2 t=vec2(1./uWidth,2./uWidth)*exp2(lod)*1.1;float c=max(cos(lat),.12);
  float g=textureLod(uRelief,uv,lod).r,land=smoothstep(.455,.515,g);
  float h=clamp((g-.533)/.467,0.,1.),deep=clamp((.439-g)/.439,0.,1.);
  float dx=land*(H(uv+vec2(t.x/c,0.),lod)-H(uv-vec2(t.x/c,0.),lod));
  float dy=land*(H(uv-vec2(0.,t.y),lod)-H(uv+vec2(0.,t.y),lod));
  vec3 n=normalize(vec3(-dx*4.4,-dy*4.4,1.));
  float s=dot(n,normalize(vec3(-.62,.62,.62)))/.62*.5;
  vec3 low=vec3(.722,.804,.690),mid=vec3(.886,.878,.741),hi=vec3(.985,.975,.945);
  vec3 L=mix(low,mid,smoothstep(.08,.42,h));L=mix(L,hi,smoothstep(.45,.86,h));
  L=mix(L,vec3(.965,.975,.985),smoothstep(1.12,1.3,abs(lat)));
  float sh=clamp((.5-s)*2.1,0.,1.),li=clamp((s-.5)*2.4,0.,1.);
  L=mix(L,L*vec3(.36,.42,.62),sh);L=mix(L,vec3(1.,.965,.80),li*.62);
  vec3 S=mix(vec3(.800,.890,.902),vec3(.430,.640,.726),smoothstep(.12,.95,deep));
  vec3 day=mix(S,L,land);day=mix(day,vec3(.80,.885,.93),pow(1.-z,2.6)*.72);
  float lum=dot(uSun,P),d=smoothstep(-.16,.12,lum);
  vec3 night=mix(vec3(.055,.110,.260),vec3(.105,.180,.360)*(1.+(s-.5)*1.5),land);
  night+=vec3(.05,.09,.16)*pow(1.-z,2.);
  float lt=textureLod(uLights,uv,max(0.,lod-1.)).r;
  night+=(vec3(1.,.74,.38)*pow(lt,1.25)*1.35+vec3(1.,.9,.7)*pow(lt,4.)*.7)*smoothstep(.10,.40,z);
  vec3 col=mix(night,day,d);col+=vec3(.95,.42,.16)*exp(-pow((lum+.015)/.055,2.))*.13;
  float A=1.-smoothstep(1.-aa,1.+aa,r);o=vec4(col*A,A);
}`;

const RAD = Math.PI / 180;

export interface GlobeRenderer {
  /** Paints the globe as it is lit at `time`, filling the canvas. */
  draw(time: number): void;
}

async function loadBitmap(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  return createImageBitmap(await response.blob());
}

/** Null when the browser has no WebGL 2 or cannot build the shader. */
export async function createGlobeRenderer(
  canvas: HTMLCanvasElement,
  urls: { readonly relief: string; readonly lights: string },
  signal: AbortSignal,
): Promise<GlobeRenderer | null> {
  const [relief, lights] = await Promise.all([
    loadBitmap(urls.relief, signal),
    loadBitmap(urls.lights, signal),
  ]);
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) return null;

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW,
  );
  const corner = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const bindTexture = (image: ImageBitmap, unit: number, name: string) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(uniform(name), unit);
    image.close();
  };
  gl.uniform1f(uniform("uWidth"), relief.width);
  gl.uniform1f(uniform("uLon"), GLOBE_VIEW.longitude * RAD);
  gl.uniform1f(uniform("uLat"), GLOBE_VIEW.latitude * RAD);
  bindTexture(relief, 0, "uRelief");
  bindTexture(lights, 1, "uLights");
  const centre = uniform("uCentre");
  const radius = uniform("uRadius");
  const sun = uniform("uSun");

  return {
    draw(time) {
      const [latitude, longitude] = subsolarPoint(time);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(centre, canvas.width / 2, canvas.height / 2);
      gl.uniform1f(radius, canvas.width / 2 - 1);
      gl.uniform3f(
        sun,
        Math.cos(latitude) * Math.cos(longitude),
        Math.cos(latitude) * Math.sin(longitude),
        Math.sin(latitude),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
