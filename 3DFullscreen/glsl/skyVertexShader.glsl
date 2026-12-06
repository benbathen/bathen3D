varying vec2 vUv;
varying vec3 pos;
uniform sampler2D skyTexture;
uniform sampler2D starTexture;
uniform float offset;

void main()
{
	pos = position;
	vUv = uv;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
}