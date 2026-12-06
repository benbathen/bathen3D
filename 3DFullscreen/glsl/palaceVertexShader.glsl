
uniform vec3 camPos;
varying vec2 vUv;
uniform sampler2D texture;
uniform sampler2D marbleYellowTex;
uniform sampler2D marbleRedTex;
uniform sampler2D lightMap;


void main()
{
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
}
