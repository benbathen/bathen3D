uniform sampler2D texture;
uniform float time;

varying float yCoord;
varying float fragAge;
varying float maxAgePP;
varying float opacityPP;

void main() { 
	vec3 color = vec3(0.2, 0.55, 0.5) + (vec3(0.0, 1.0, 0.0) * smoothstep(0.0, 40.0, fragAge));
	vec4 tex = texture2D( texture, vec2 (gl_PointCoord.x, 1.0 - gl_PointCoord.y ));
	gl_FragColor = vec4(tex.r * color.r, tex.g * color.g, tex.b * color.b, tex.a * ( smoothstep(0.0, 16.0, fragAge) - (smoothstep(16.0, maxAgePP, fragAge))) * opacityPP);
}