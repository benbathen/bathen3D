uniform sampler2D texture;

varying float opacityPP;

void main() { 
	vec4 tex = texture2D( texture, vec2 (gl_PointCoord.x, 1.0 - gl_PointCoord.y ));
	gl_FragColor = vec4(tex.r , tex.g , tex.b , tex.a * opacityPP );
}