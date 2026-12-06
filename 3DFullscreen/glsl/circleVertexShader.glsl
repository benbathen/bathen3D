uniform sampler2D texture;
uniform float offset;

varying vec2 vUv;
varying vec3 pos;

void main() { 
	vec4 mvPosition = modelViewMatrix * vec4( position , 1.0 );
	vUv = uv;
	pos = position;
	gl_Position = projectionMatrix * mvPosition;
}