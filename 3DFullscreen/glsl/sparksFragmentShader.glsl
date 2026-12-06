uniform sampler2D texture;
uniform float time;

varying float yCoord;
varying float fragAge;
varying float maxAgePP;
varying float opacityPP;
varying vec3 colorPP;

void main() { 
	vec4 tex = texture2D( texture, vec2 (gl_PointCoord.x, 1.0 - gl_PointCoord.y ));
	gl_FragColor = vec4(tex.r * colorPP.r, tex.g * colorPP.g, tex.b * colorPP.b, tex.a * ( smoothstep(0.0, 3.0, fragAge) - (smoothstep(3.0, maxAgePP, fragAge))) * opacityPP);
}