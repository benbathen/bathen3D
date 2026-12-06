attribute float size;
attribute vec3 velocity;
attribute float maxAge;
attribute float opacity;
attribute vec3 color;

uniform float time;
uniform vec3 camPos;

varying float yCoord;
varying float fragAge;
varying float maxAgePP;
varying float opacityPP;
varying vec3 colorPP;


float linstep(float low, float high, float v)
{
    return clamp((v-low)/(high-low), 0.0, 1.0);
}

void main() { 
	vec3 vPos = position + (velocity * (mod(time, maxAge)));
	vec4 mvPosition = modelViewMatrix * vec4( vPos , 1.0 );
	yCoord = position.y;
	opacityPP = opacity;
	fragAge = mod(time, maxAge);
	maxAgePP = maxAge;
	float dist = length(position - camPos);
	colorPP = color;
	gl_PointSize = (size * ((fragAge / maxAge) + 0.75)) * (1.0 - linstep(0.0, 500.0, dist) + 0.25); 
	gl_Position = projectionMatrix * mvPosition;
}