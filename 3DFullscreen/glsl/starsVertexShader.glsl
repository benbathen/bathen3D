attribute float size;
attribute float opacity;

varying float opacityPP;


void main() { 
	vec4 mvPosition = modelViewMatrix * vec4( position , 1.0 );
	opacityPP = opacity;
	gl_PointSize = size; 
	gl_Position = projectionMatrix * mvPosition;
}