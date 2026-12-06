uniform vec3 camPos;
varying vec2 vUv;
uniform sampler2D texture;
uniform sampler2D marbleYellowTex;
uniform sampler2D marbleRedTex;
uniform sampler2D lightMap;

void main( void ) {
	vec4 tex = texture2D(texture, vUv);
	vec4 mblTexY = texture2D(marbleYellowTex, vUv * 5.0);
	vec4 mblTexR = texture2D(marbleRedTex, vUv * 5.0);
	vec4 lghtMap = texture2D(lightMap, vUv);
	vec4 combinedTex = mix(mblTexY, mblTexR, tex.r);
	gl_FragColor = vec4(combinedTex.r * lghtMap.r, combinedTex.g * lghtMap.g, combinedTex.b * lghtMap.b, 1.0);
}
