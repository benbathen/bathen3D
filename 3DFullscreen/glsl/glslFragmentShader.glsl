varying vec2 vUv;
varying float dist;

uniform sampler2D map1;
uniform sampler2D map2;
uniform sampler2D dispMap;
uniform sampler2D transition;

void main( void ) {
	vec4 map1Tex = texture2D(map1, vUv * 40.0 );
	vec4 map2Tex = texture2D(map2, vUv * 40.0);
	vec4 transitionTex = texture2D(transition, vUv);
	float gradient = 1.0 - smoothstep(0.0, 30.0, dist);
	gl_FragColor = mix(map1Tex, map2Tex, transitionTex) * gradient;
}