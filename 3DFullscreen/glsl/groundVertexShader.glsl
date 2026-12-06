varying vec2 vUv;
varying float dist;

uniform sampler2D map1;
uniform sampler2D map2;
uniform sampler2D dispMap;
uniform sampler2D transition;


void main()
{
	vec4 groundTex = texture2D(map1, uv * 10.0);
	vec4 dispTex = texture2D(dispMap, uv);
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position , 1.0 );
	dist = length(position);
	mvPosition.y += dispTex.r * 5.0;
	gl_Position = projectionMatrix * mvPosition;
}
