import{$ as e,$t as t,A as n,An as r,Bn as i,C as a,Cn as o,Ct as s,D as c,Dn as l,E as u,F as d,Fn as f,Gn as p,H as m,Hn as h,I as g,In as _,J as v,Jn as y,K as b,Kn as x,Ln as S,M as C,Mn as w,N as T,Nn as E,O as D,On as O,P as k,Pn as A,Q as ee,R as j,Rn as te,S as ne,Sn as M,St as N,T as P,Tn as F,U as re,Un as I,V as L,Vn as ie,W as R,Wn as ae,X as oe,Y as se,Z as ce,_ as z,_n as le,an as ue,at as B,b as de,bn as fe,ct as pe,d as V,dn as me,dt as he,en as ge,et as _e,f as ve,fn as ye,ft as be,g as xe,gt as Se,h as Ce,hn as we,ht as Te,in as Ee,it as De,j as Oe,jn as ke,k as Ae,kn as je,l as Me,lt as Ne,m as Pe,mn as Fe,mt as Ie,n as H,nt as Le,o as U,on as Re,ot as ze,pn as Be,pt as W,q as Ve,qn as He,rn as Ue,rt as G,st as K,tn as We,tt as q,u as Ge,ut as Ke,v as qe,vn as Je,vt as Ye,w as Xe,x as Ze,xn as Qe,y as $e,yn as et,z as tt,zn as nt}from"./i18n-CEVOgmiO.js";var rt=Object.create,it=Object.defineProperty,at=Object.getOwnPropertyDescriptor,ot=Object.getOwnPropertyNames,st=Object.getPrototypeOf,ct=Object.prototype.hasOwnProperty,lt=(e,t)=>()=>(t||(e((t={exports:{}}).exports,t,t.exports),e=null),t.exports),ut=(e,t,n,r)=>{if(t&&typeof t==`object`||typeof t==`function`)for(var i=ot(t),a=0,o=i.length,s;a<o;a++)s=i[a],!ct.call(e,s)&&s!==n&&it(e,s,{get:(e=>t[e]).bind(null,s),enumerable:!(r=at(t,s))||r.enumerable});return e},dt=(e,t,n)=>(n=e==null?{}:rt(st(e)),ut(t||!e||!e.__esModule||!ct.call(e,`default`)?it(n,`default`,{value:e,enumerable:!0}):n,e));function ft(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function pt(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var J={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Y={common:{diffuse:{value:new z(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new e},alphaMap:{value:null},alphaMapTransform:{value:new e},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new e}},envmap:{envMap:{value:null},envMapRotation:{value:new e},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new e}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new e}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new e},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new e},normalScale:{value:new ke(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new e},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new e}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new e}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new e}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new z(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new z(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new e},alphaTest:{value:0},uvTransform:{value:new e}},sprite:{diffuse:{value:new z(16777215)},opacity:{value:1},center:{value:new ke(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new e},alphaMap:{value:null},alphaMapTransform:{value:new e},alphaTest:{value:0}}},mt={basic:{uniforms:p([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:J.meshbasic_vert,fragmentShader:J.meshbasic_frag},lambert:{uniforms:p([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new z(0)},envMapIntensity:{value:1}}]),vertexShader:J.meshlambert_vert,fragmentShader:J.meshlambert_frag},phong:{uniforms:p([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new z(0)},specular:{value:new z(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:J.meshphong_vert,fragmentShader:J.meshphong_frag},standard:{uniforms:p([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new z(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag},toon:{uniforms:p([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new z(0)}}]),vertexShader:J.meshtoon_vert,fragmentShader:J.meshtoon_frag},matcap:{uniforms:p([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:J.meshmatcap_vert,fragmentShader:J.meshmatcap_frag},points:{uniforms:p([Y.points,Y.fog]),vertexShader:J.points_vert,fragmentShader:J.points_frag},dashed:{uniforms:p([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:J.linedashed_vert,fragmentShader:J.linedashed_frag},depth:{uniforms:p([Y.common,Y.displacementmap]),vertexShader:J.depth_vert,fragmentShader:J.depth_frag},normal:{uniforms:p([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:J.meshnormal_vert,fragmentShader:J.meshnormal_frag},sprite:{uniforms:p([Y.sprite,Y.fog]),vertexShader:J.sprite_vert,fragmentShader:J.sprite_frag},background:{uniforms:{uvTransform:{value:new e},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:J.background_vert,fragmentShader:J.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new e}},vertexShader:J.backgroundCube_vert,fragmentShader:J.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:J.cube_vert,fragmentShader:J.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:J.equirect_vert,fragmentShader:J.equirect_frag},distance:{uniforms:p([Y.common,Y.displacementmap,{referencePosition:{value:new w},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:J.distance_vert,fragmentShader:J.distance_frag},shadow:{uniforms:p([Y.lights,Y.fog,{color:{value:new z(0)},opacity:{value:1}}]),vertexShader:J.shadow_vert,fragmentShader:J.shadow_frag}};mt.physical={uniforms:p([mt.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new e},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new e},clearcoatNormalScale:{value:new ke(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new e},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new e},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new e},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new e},sheen:{value:0},sheenColor:{value:new z(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new e},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new e},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new e},transmissionSamplerSize:{value:new ke},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new e},attenuationDistance:{value:0},attenuationColor:{value:new z(0)},specularColor:{value:new z(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new e},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new e},anisotropyVector:{value:new ke},anisotropyMap:{value:null},anisotropyMapTransform:{value:new e}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag};var ht={r:0,b:0,g:0},gt=new _e,_t=new e;_t.set(-1,0,0,0,1,0,0,0,1);function vt(e,t,n,r,i,a){let o=new z(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new q(new Ge(1,1,1),new Fe({name:`BackgroundCubeMaterial`,uniforms:S(mt.backgroundCube.uniforms),vertexShader:mt.backgroundCube.vertexShader,fragmentShader:mt.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(gt.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(_t),l.material.toneMapped=qe.getTransfer(i.colorSpace)!==ye,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new q(new Ie(2,2),new Fe({name:`BackgroundMaterial`,uniforms:S(mt.background.uniforms),vertexShader:mt.background.vertexShader,fragmentShader:mt.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=qe.getTransfer(i.colorSpace)!==ye,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(ht,I(e)),n.buffers.color.setClear(ht.r,ht.g,ht.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function yt(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function bt(e,t,n){let r;function i(e){r=e}function a(t,i){e.drawArrays(r,t,i),n.update(i,r,1)}function o(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))}function s(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}this.setMode=i,this.render=a,this.renderInstances=o,this.renderMultiDraw=s}function xt(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(He(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&He(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&He(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function St(t){let n=this,r=null,i=0,a=!1,o=!1,s=new W,c=new e,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||i!==0||a;return a=t,i=e.length,n},this.beginShadows=function(){o=!0,d(null)},this.endShadows=function(){o=!1},this.setGlobalState=function(e,t){r=d(e,t,0)},this.setState=function(e,n,s){let c=e.clippingPlanes,f=e.clipIntersection,p=e.clipShadows,m=t.get(e);if(!a||c===null||c.length===0||o&&!p)o?d(null):u();else{let e=o?0:i,t=e*4,a=m.clippingState||null;l.value=a,a=d(c,n,t,s);for(let e=0;e!==t;++e)a[e]=r[e];m.clippingState=a,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function u(){l.value!==r&&(l.value=r,l.needsUpdate=i>0),n.numPlanes=i,n.numIntersection=0}function d(e,t,r,i){let a=e===null?0:e.length,o=null;if(a!==0){if(o=l.value,i!==!0||o===null){let n=r+a*4,i=t.matrixWorldInverse;c.getNormalMatrix(i),(o===null||o.length<n)&&(o=new Float32Array(n));for(let t=0,n=r;t!==a;++t,n+=4)s.copy(e[t]).applyMatrix4(i,c),s.normal.toArray(o,n),o[n+3]=s.constant}l.value=o,l.needsUpdate=!0}return n.numPlanes=a,n.numIntersection=0,o}}var Ct=class extends f{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new ne(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new Ge(5,5,5),i=new Fe({name:`CubemapFromEquirect`,uniforms:S(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new q(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=Ve),new de(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},wt=256,Tt=3,Et=20,Dt=256,Ot=16,kt=3,At=new w,jt=new z,Mt=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new de(1,10,null),this._boxMesh=new q(new Ge(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=At}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(jt));let h=new de(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=zt(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Rt(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(wt,ie(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?wt:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Nt(e,!1,!1),n=Math.log2(e)-Tt;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Nt(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=zt()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Rt()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Ft(),this._integrationMaterial=It());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Ot);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-kt)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Dt*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=Lt());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Nt(e,t,n){return new Ct(e,{minFilter:v,generateMipmaps:t,type:m,colorSpace:oe,depthBuffer:n})}function Pt(e,t,n){return new Fe({name:e,uniforms:t,vertexShader:J.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Ft(){return Pt(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Dt}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function It(){return Pt(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ot}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Lt(){return Pt(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Et}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Rt(){return Pt(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function zt(){return Pt(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Bt(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n)){let e=t.get(n).texture;return s(e,n.mapping)}{let r=n.image;if(r&&r.height>0){let i=new Ct(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Mt(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Mt(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function Vt(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&y(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Ht(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?Qe:fe)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Ut(e,t,n){let r;function i(e){r=e}let a,o;function s(e){a=e.type,o=e.bytesPerElement}function c(t,i){e.drawElements(r,i,a,t*o),n.update(i,r,1)}function l(t,i,s){s!==0&&(e.drawElementsInstanced(r,i,a,t*o,s),n.update(i,r,s))}function u(e,i,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,i,0,a,e,0,o);let s=0;for(let e=0;e<o;e++)s+=i[e];n.update(s,r,1)}this.setMode=i,this.setIndex=s,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function Wt(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,a){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*a;break;case e.LINES:n.lines+=t/2*a;break;case e.LINE_STRIP:n.lines+=a*(t-1);break;case e.LINE_LOOP:n.lines+=a*t;break;case e.POINTS:n.points+=a*t;break;default:i(`WebGLInfo: Unknown draw mode:`,r)}}function a(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:a,update:r}}function Gt(e,t,n){let r=new WeakMap,i=new E;function a(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),_=new P(h,p,m,u);_.type=g,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:_,size:new ke(p,m)},r.set(o,d);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}return{update:a}}function Kt(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var qt={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Jt(e,t,n,r,i,a){let o=new f(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new ve;u.setAttribute(`position`,new d([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new d([0,2,0,0,2,0],2));let p=new We({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new q(u,p),g=new he(-1,1,1,-1,0,1),_=null,v=null,y=!1,b,x=null,S=[],C=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<S.length;n++){let r=S[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){S=e,C=S.length>0&&S[0].isRenderPass===!0;let t=o.width,n=o.height;S.length>0&&s===null&&(s=new f(t,n,{type:m,depthBuffer:!1,stencilBuffer:!1}),c=new f(t,n,{type:m,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&S.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Ae(t,n),a===!0&&(l.format=D,l.type=F)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<S.length;e++){let i=S[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(y||e.toneMapping===0&&S.length===0)return!1;if(x=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(o),b=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e,t){e.toneMapping=b,y=!0;let n=o,r=s;for(let i=0;i<S.length;i++){let a=S[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(_!==e.outputColorSpace||v!==e.toneMapping){_=e.outputColorSpace,v=e.toneMapping,p.defines={},qe.getTransfer(_)===`srgb`&&(p.defines.SRGB_TRANSFER=``);let t=qt[v];t&&(p.defines[t]=``),p.needsUpdate=!0}p.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(x),e.render(h,g),x=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),u.dispose(),p.dispose()}}var Yt=new Je,Xt=new Ae(1,1),Zt=new Ze(1),Qt=new P,$t=new Xe,en=new ne,tn=[],nn=[],rn=new Float32Array(16),an=new Float32Array(9),on=new Float32Array(4);function sn(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=tn[i];if(a===void 0&&(a=new Float32Array(i),tn[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function cn(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ln(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function un(e,t){let n=nn[t];n===void 0&&(n=new Int32Array(t),nn[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function dn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function fn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cn(n,t))return;e.uniform2fv(this.addr,t),ln(n,t)}}function pn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(cn(n,t))return;e.uniform3fv(this.addr,t),ln(n,t)}}function mn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cn(n,t))return;e.uniform4fv(this.addr,t),ln(n,t)}}function hn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cn(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ln(n,t)}else{if(cn(n,r))return;on.set(r),e.uniformMatrix2fv(this.addr,!1,on),ln(n,r)}}function gn(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cn(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ln(n,t)}else{if(cn(n,r))return;an.set(r),e.uniformMatrix3fv(this.addr,!1,an),ln(n,r)}}function _n(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(cn(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ln(n,t)}else{if(cn(n,r))return;rn.set(r),e.uniformMatrix4fv(this.addr,!1,rn),ln(n,r)}}function vn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function yn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cn(n,t))return;e.uniform2iv(this.addr,t),ln(n,t)}}function bn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cn(n,t))return;e.uniform3iv(this.addr,t),ln(n,t)}}function xn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cn(n,t))return;e.uniform4iv(this.addr,t),ln(n,t)}}function Sn(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Cn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(cn(n,t))return;e.uniform2uiv(this.addr,t),ln(n,t)}}function wn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(cn(n,t))return;e.uniform3uiv(this.addr,t),ln(n,t)}}function Tn(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(cn(n,t))return;e.uniform4uiv(this.addr,t),ln(n,t)}}function En(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Dn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?En(Xt):Yt,n.setTexture2D(t||a,i)}function On(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||$t,i)}function kn(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?En(Zt):en,n.setTextureCube(t||a,i)}function An(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Qt,i)}function jn(e){switch(e){case 5126:return dn;case 35664:return fn;case 35665:return pn;case 35666:return mn;case 35674:return hn;case 35675:return gn;case 35676:return _n;case 5124:case 35670:return vn;case 35667:case 35671:return yn;case 35668:case 35672:return bn;case 35669:case 35673:return xn;case 5125:return Sn;case 36294:return Cn;case 36295:return wn;case 36296:return Tn;case 35678:case 36198:case 36298:case 36306:case 35682:return Dn;case 35679:case 36299:case 36307:return On;case 35680:case 36300:case 36308:case 36293:return kn;case 36289:case 36303:case 36311:case 36292:return An}}function Mn(e,t){e.uniform1fv(this.addr,t)}function Nn(e,t){let n=sn(t,this.size,2);e.uniform2fv(this.addr,n)}function Pn(e,t){let n=sn(t,this.size,3);e.uniform3fv(this.addr,n)}function Fn(e,t){let n=sn(t,this.size,4);e.uniform4fv(this.addr,n)}function In(e,t){let n=sn(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ln(e,t){let n=sn(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Rn(e,t){let n=sn(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function zn(e,t){e.uniform1iv(this.addr,t)}function Bn(e,t){e.uniform2iv(this.addr,t)}function Vn(e,t){e.uniform3iv(this.addr,t)}function Hn(e,t){e.uniform4iv(this.addr,t)}function Un(e,t){e.uniform1uiv(this.addr,t)}function Wn(e,t){e.uniform2uiv(this.addr,t)}function Gn(e,t){e.uniform3uiv(this.addr,t)}function Kn(e,t){e.uniform4uiv(this.addr,t)}function qn(e,t,n){let r=this.cache,i=t.length,a=un(n,i);cn(r,a)||(e.uniform1iv(this.addr,a),ln(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?En(Xt):Yt;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Jn(e,t,n){let r=this.cache,i=t.length,a=un(n,i);cn(r,a)||(e.uniform1iv(this.addr,a),ln(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||$t,a[e])}function Yn(e,t,n){let r=this.cache,i=t.length,a=un(n,i);cn(r,a)||(e.uniform1iv(this.addr,a),ln(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?En(Zt):en;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Xn(e,t,n){let r=this.cache,i=t.length,a=un(n,i);cn(r,a)||(e.uniform1iv(this.addr,a),ln(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Qt,a[e])}function Zn(e){switch(e){case 5126:return Mn;case 35664:return Nn;case 35665:return Pn;case 35666:return Fn;case 35674:return In;case 35675:return Ln;case 35676:return Rn;case 5124:case 35670:return zn;case 35667:case 35671:return Bn;case 35668:case 35672:return Vn;case 35669:case 35673:return Hn;case 5125:return Un;case 36294:return Wn;case 36295:return Gn;case 36296:return Kn;case 35678:case 36198:case 36298:case 36306:case 35682:return qn;case 35679:case 36299:case 36307:return Jn;case 35680:case 36300:case 36308:case 36293:return Yn;case 36289:case 36303:case 36311:case 36292:return Xn}}var Qn=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=jn(t.type)}},$n=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Zn(t.type)}},er=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},tr=/(\w+)(\])?(\[|\.)?/g;function nr(e,t){e.seq.push(t),e.map[t.id]=t}function rr(e,t,n){let r=e.name,i=r.length;for(tr.lastIndex=0;;){let a=tr.exec(r),o=tr.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){nr(n,l===void 0?new Qn(s,e,t):new $n(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new er(s),nr(n,e)),n=e}}}var ir=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);rr(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ar(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var or=37297,sr=0;function cr(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var lr=new e;function ur(e){qe._getMatrix(lr,qe.workingColorSpace,e);let t=`mat3( ${lr.elements.map(e=>e.toFixed(4))} )`;switch(qe.getTransfer(e)){case ce:return[t,`LinearTransferOETF`];case ye:return[t,`sRGBTransferOETF`];default:return He(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function dr(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+cr(e.getShaderSource(t),r)}return i}function fr(e,t){let n=ur(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var pr={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function mr(e,t){let n=pr[t];return n===void 0?(He(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var hr=new w;function gr(){return qe.getLuminanceCoefficients(hr),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${hr.x.toFixed(4)}, ${hr.y.toFixed(4)}, ${hr.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function _r(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(br).join(`
`)}function vr(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function yr(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function br(e){return e!==``}function xr(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Sr(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Cr=/^[ \t]*#include +<([\w\d./]+)>/gm;function wr(e){return e.replace(Cr,Tr)}function Tr(e,t){let n=J[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return wr(n)}var Er=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Dr(e){return e.replace(Er,Or)}function Or(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function kr(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var Ar={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function jr(e){return Ar[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Mr={302:`ENVMAP_MODE_REFRACTION`};function Nr(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Mr[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Pr={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function Fr(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Pr[e.combine]||`ENVMAP_BLENDING_NONE`}function Ir(e,t,n,r){let a=e.getContext(),o=n.defines,s=n.vertexShader,c=n.fragmentShader,l=jr(n),u=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,d=Nr(n),f=Fr(n),p=_r(n),m=vr(o),h=a.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(br).join(`
`),g.length>0&&(g+=`
`),_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(br).join(`
`),_.length>0&&(_+=`
`)):(g=[kr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(br).join(`
`),_=[kr(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:J.tonemapping_pars_fragment,n.toneMapping===0?``:mr(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,J.colorspace_pars_fragment,fr(`linearToOutputTexel`,n.outputColorSpace),gr(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(br).join(`
`)),s=wr(s),s=xr(s,n),s=Sr(s,n),c=wr(c),c=xr(c,n),c=Sr(c,n),s=Dr(s),c=Dr(c),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+s,b=v+_+c,x=ar(a,a.VERTEX_SHADER,y),S=ar(a,a.FRAGMENT_SHADER,b);a.attachShader(h,x),a.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&a.bindAttribLocation(h,0,`position`):a.bindAttribLocation(h,0,n.index0AttributeName),a.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=a.getProgramInfoLog(h)||``,r=a.getShaderInfoLog(x)||``,o=a.getShaderInfoLog(S)||``,s=n.trim(),c=r.trim(),l=o.trim(),u=!0,d=!0;if(a.getProgramParameter(h,a.LINK_STATUS)===!1){if(u=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(a,h,x,S);else{let e=dr(a,x,`vertex`),n=dr(a,S,`fragment`);i(`WebGLProgram: Shader Error `+a.getError()+` - VALIDATE_STATUS `+a.getProgramParameter(h,a.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+s+`
`+e+`
`+n)}}else s===``?(c===``||l===``)&&(d=!1):He(`WebGLProgram: Program Info Log:`,s);d&&(t.diagnostics={runnable:u,programLog:s,vertexShader:{log:c,prefix:g},fragmentShader:{log:l,prefix:_}})}a.deleteShader(x),a.deleteShader(S),w=new ir(a,h),T=yr(a,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=a.getProgramParameter(h,or)),E},this.destroy=function(){r.releaseStatesOfProgram(this),a.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=sr++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Lr=0,Rr=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new zr(e),t.set(e,n)),n}},zr=class{constructor(e){this.id=Lr++,this.code=e,this.usedTimes=0}};function Br(e){return e===1030||e===37490||e===36285}function Vr(e,t,n,r,i,a){let o=new b,s=new Rr,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&He(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=mt[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),j=m.isInstancedMesh===!0,te=m.isBatchedMesh===!0,ne=!!i.map,M=!!i.matcap,N=!!b,P=N&&b.isPMREMTexture===!0,F=!!i.aoMap,re=!!i.lightMap,I=!!i.bumpMap&&i.wireframe===!1,L=!!i.normalMap,ie=!!i.displacementMap,R=!!i.emissiveMap,ae=!!i.metalnessMap,oe=!!i.roughnessMap,se=i.anisotropy>0,ce=i.clearcoat>0,z=i.diffuseRoughness>0,le=i.dispersion>0,ue=i.retroreflectivity>0,B=i.iridescence>0,de=i.sheen>0,fe=i.transmission>0,pe=se&&!!i.anisotropyMap,V=ce&&!!i.clearcoatMap,me=ce&&!!i.clearcoatNormalMap,he=ce&&!!i.clearcoatRoughnessMap,ge=z&&!!i.diffuseRoughnessMap,_e=B&&!!i.iridescenceMap,ve=B&&!!i.iridescenceThicknessMap,ye=de&&!!i.sheenColorMap,be=de&&!!i.sheenRoughnessMap,xe=!!i.specularMap,Se=!!i.specularColorMap,Ce=!!i.specularIntensityMap,we=fe&&!!i.transmissionMap,Te=fe&&!!i.thicknessMap,Ee=!!i.gradientMap,De=!!i.alphaMap,Oe=i.alphaTest>0,ke=!!i.alphaHash,Ae=!!i.extensions,je=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(je=e.toneMapping);let Me=P?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Ne={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:te,batchingColor:te&&m._colorsTexture!==null,instancing:j,instancingColor:j&&m.instanceColor!==null,instancingMorph:j&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:qe.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:M,envMap:N,envMapMode:N&&b.mapping,envMapPMREM:P,envMapMaxLod:P?Me.length-1:null,envMapSize:P?Me[0].width:null,aoMap:F,lightMap:re,bumpMap:I,normalMap:L,displacementMap:ie,emissiveMap:R,normalMapObjectSpace:L&&i.normalMapType===1,normalMapTangentSpace:L&&i.normalMapType===0,packedNormalMap:L&&i.normalMapType===0&&Br(i.normalMap.format),metalnessMap:ae,roughnessMap:oe,anisotropy:se,anisotropyMap:pe,clearcoat:ce,clearcoatMap:V,clearcoatNormalMap:me,clearcoatRoughnessMap:he,diffuseRoughness:z,diffuseRoughnessMap:ge,dispersion:le,retroreflection:ue,iridescence:B,iridescenceMap:_e,iridescenceThicknessMap:ve,sheen:de,sheenColorMap:ye,sheenRoughnessMap:be,specularMap:xe,specularColorMap:Se,specularIntensityMap:Ce,transmission:fe,transmissionMap:we,thicknessMap:Te,gradientMap:Ee,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:De,alphaTest:Oe,alphaHash:ke,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:F&&p(i.aoMap.channel),lightMapUv:re&&p(i.lightMap.channel),bumpMapUv:I&&p(i.bumpMap.channel),normalMapUv:L&&p(i.normalMap.channel),displacementMapUv:ie&&p(i.displacementMap.channel),emissiveMapUv:R&&p(i.emissiveMap.channel),metalnessMapUv:ae&&p(i.metalnessMap.channel),roughnessMapUv:oe&&p(i.roughnessMap.channel),anisotropyMapUv:pe&&p(i.anisotropyMap.channel),clearcoatMapUv:V&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:me&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:he&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:ge&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:_e&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ve&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ye&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:be&&p(i.sheenRoughnessMap.channel),specularMapUv:xe&&p(i.specularMap.channel),specularColorMapUv:Se&&p(i.specularColorMap.channel),specularIntensityMapUv:Ce&&p(i.specularIntensityMap.channel),transmissionMapUv:we&&p(i.transmissionMap.channel),thicknessMapUv:Te&&p(i.thicknessMap.channel),alphaMapUv:De&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(L||se),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(ne||De),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&L===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:je,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&qe.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:R&&i.emissiveMap.isVideoTexture===!0&&qe.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Ae&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Ae&&i.extensions.multiDraw===!0||te)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Ne.vertexUv1s=c.has(1),Ne.vertexUv2s=c.has(2),Ne.vertexUv3s=c.has(3),c.clear(),Ne}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=mt[t];n=M.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new Ir(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function x(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function S(e){s.remove(e)}function C(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:x,releaseShaderCache:S,programs:l,dispose:C}}function Hr(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Ur(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Wr(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Gr(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Ur),r.length>1&&r.sort(t||Wr),i.length>1&&i.sort(t||Wr)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function Kr(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Gr,e.set(t,[i])):n>=r.length?(i=new Gr,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function qr(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new w,color:new z};break;case`SpotLight`:n={position:new w,direction:new w,color:new z,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new w,color:new z,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new w,skyColor:new z,groundColor:new z};break;case`RectAreaLight`:n={color:new z,position:new w,halfWidth:new w,halfHeight:new w}}return e[t.id]=n,n}}}function Jr(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ke,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Yr=0;function Xr(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Zr(e){let t=new qr,n=Jr(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new w);let i=new w,a=new _e,o=new _e;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Xr);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Yr++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Qr(e){let t=new Zr(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function $r(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Qr(e),t.set(n,[a])):r>=i.length?(a=new Qr(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var ei=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ti=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ni=[new w(1,0,0),new w(-1,0,0),new w(0,1,0),new w(0,-1,0),new w(0,0,1),new w(0,0,-1)],ri=[new w(0,-1,0),new w(0,-1,0),new w(0,0,1),new w(0,0,-1),new w(0,-1,0),new w(0,-1,0)],ii=new _e,ai=new w,oi=new w;function si(e,n,r){let i=new j,a=new ke,o=new ke,s=new E,u=new G,d=new De,p={},h=r.maxTextureSize,_={0:1,1:0,2:2},v=new Fe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ke},radius:{value:4}},vertexShader:ei,fragmentShader:ti}),y=v.clone();y.defines.HORIZONTAL_PASS=1;let b=new ve;b.setAttribute(`position`,new V(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new q(b,v),S=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let C=this.type;this.render=function(n,r,u){if(S.enabled===!1||S.autoUpdate===!1&&S.needsUpdate===!1||n.length===0)return;this.type===2&&(He(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let d=e.getRenderTarget(),p=e.getActiveCubeFace(),_=e.getActiveMipmapLevel(),v=e.state;v.setBlending(0),v.buffers.depth.getReversed()===!0?v.buffers.color.setClear(0,0,0,0):v.buffers.color.setClear(1,1,1,1),v.buffers.depth.setTest(!0),v.setScissorTest(!1);let y=C!==this.type;y&&r.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let d=0,p=n.length;d<p;d++){let p=n[d],_=p.shadow;if(_===void 0){He(`WebGLShadowMap:`,p,`has no shadow.`);continue}if(_.autoUpdate===!1&&_.needsUpdate===!1)continue;a.copy(_.mapSize);let b=_.getFrameExtents();a.multiply(b),o.copy(_.mapSize),(a.x>h||a.y>h)&&(a.x>h&&(o.x=Math.floor(h/b.x),a.x=o.x*b.x,_.mapSize.x=o.x),a.y>h&&(o.y=Math.floor(h/b.y),a.y=o.y*b.y,_.mapSize.y=o.y));let x=e.state.buffers.depth.getReversed();if(_.camera._reversedDepth=x,_.map===null||y===!0){if(_.map!==null&&(_.map.depthTexture!==null&&(_.map.depthTexture.dispose(),_.map.depthTexture=null),_.map.dispose()),this.type===3){if(p.isPointLight){He(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}_.map=new f(a.x,a.y,{format:t,type:m,minFilter:Ve,magFilter:Ve,generateMipmaps:!1}),_.map.texture.name=p.name+`.shadowMap`,_.map.depthTexture=new Ae(a.x,a.y,g),_.map.depthTexture.name=p.name+`.shadowMapDepth`,_.map.depthTexture.format=c,_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=K,_.map.depthTexture.magFilter=K}else p.isPointLight?(_.map=new Ct(a.x),_.map.depthTexture=new Ze(a.x,l)):(_.map=new f(a.x,a.y),_.map.depthTexture=new Ae(a.x,a.y,l)),_.map.depthTexture.name=p.name+`.shadowMap`,_.map.depthTexture.format=c,this.type===1?(_.map.depthTexture.compareFunction=x?518:515,_.map.depthTexture.minFilter=Ve,_.map.depthTexture.magFilter=Ve):(_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=K,_.map.depthTexture.magFilter=K);_.camera.updateProjectionMatrix()}_.map.isWebGLCubeRenderTarget!==!0&&(_.map.width!==a.x||_.map.height!==a.y)&&_.map.setSize(a.x,a.y);let S=_.map.isWebGLCubeRenderTarget?6:_.getViewportCount();p.isPointLight!==!0&&_.updateMatrices(p,u);let C=_.camera.layers.mask&4294967294?_.camera.layers:u.layers;for(let t=0;t<S;t++){let n=_.getCamera(t);if(p.isPointLight){let e=_.camera,n=_.matrix,r=p.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),ai.setFromMatrixPosition(p.matrixWorld),e.position.copy(ai),oi.copy(e.position),oi.add(ni[t]),e.up.copy(ri[t]),e.lookAt(oi),e.updateMatrixWorld(),n.makeTranslation(-ai.x,-ai.y,-ai.z),ii.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),_._frustum.setFromProjectionMatrix(ii,e.coordinateSystem,e.reversedDepth)}if(_.map.isWebGLCubeRenderTarget)e.setRenderTarget(_.map,t),e.clear();else{t===0&&(e.setRenderTarget(_.map),e.clear());let n=_.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),v.viewport(s)}i=_.getFrustum(t),D(r,u,n,p,C,this.type)}_.isPointLightShadow!==!0&&this.type===3&&w(_,u),_.needsUpdate=!1}C=this.type,S.needsUpdate=!1,e.setRenderTarget(d,p,_)};function w(r,i){let o=n.update(x);v.defines.VSM_SAMPLES!==r.blurSamples&&(v.defines.VSM_SAMPLES=r.blurSamples,y.defines.VSM_SAMPLES=r.blurSamples,v.needsUpdate=!0,y.needsUpdate=!0),r.mapPass===null?r.mapPass=new f(a.x,a.y,{format:t,type:m}):(r.mapPass.width!==r.map.width||r.mapPass.height!==r.map.height)&&r.mapPass.setSize(r.map.width,r.map.height),v.uniforms.shadow_pass.value=r.map.depthTexture,v.uniforms.resolution.value.set(r.map.width,r.map.height),v.uniforms.radius.value=r.radius,e.setRenderTarget(r.mapPass),e.clear(),e.renderBufferDirect(i,null,o,v,x,null),y.uniforms.shadow_pass.value=r.mapPass.texture,y.uniforms.resolution.value.set(r.map.width,r.map.height),y.uniforms.radius.value=r.radius,e.setRenderTarget(r.map),e.clear(),e.renderBufferDirect(i,null,o,y,x,null)}function T(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?d:u,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=p[e];r===void 0&&(r={},p[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,O)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?_[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function D(t,r,a,o,s,c){if(t.visible===!1)return;if(t.layers.test(s)&&(t.isMesh||t.isLine||t.isPoints)&&(t.castShadow||t.receiveShadow&&c===3)&&(!t.frustumCulled||t.intersectsFrustum(i))){t.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,t.matrixWorld);let i=n.update(t),s=t.material;if(Array.isArray(s)){let n=i.groups;for(let l=0,u=n.length;l<u;l++){let u=n[l],d=s[u.materialIndex];if(d&&d.visible){let n=T(t,d,o,c);t.onBeforeShadow(e,t,r,a,i,n,u),e.renderBufferDirect(a,null,i,n,t,u),t.onAfterShadow(e,t,r,a,i,n,u)}}}else if(s.visible){let n=T(t,s,o,c);t.onBeforeShadow(e,t,r,a,i,n,null),e.renderBufferDirect(a,null,i,n,t,null),t.onAfterShadow(e,t,r,a,i,n,null)}}let l=t.children;for(let e=0,t=l.length;e<t;e++)D(l[e],r,a,o,s,c)}function O(e){e.target.removeEventListener(`dispose`,O);for(let t in p){let n=p[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function ci(e,t){function n(){let t=!1,n=new E,r=null,i=new E(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?se(e.DEPTH_TEST):ce(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ue[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function a(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?se(e.STENCIL_TEST):ce(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let o=new n,s=new r,c=new a,l={},u=new WeakMap,d={},f={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new z(0,0,0),D=0,O=!1,k=null,A=null,ee=null,j=null,te=null,ne=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),M=!1,N=0,P=e.getParameter(e.VERSION);P.indexOf(`WebGL`)===-1?P.indexOf(`OpenGL ES`)!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(P)[1]),M=N>=2):(N=parseFloat(/^WebGL (\d)/.exec(P)[1]),M=N>=1);let F=null,re={},I=e.getParameter(e.SCISSOR_BOX),L=e.getParameter(e.VIEWPORT),ie=new E().fromArray(I),R=new E().fromArray(L);function ae(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let oe={};oe[e.TEXTURE_2D]=ae(e.TEXTURE_2D,e.TEXTURE_2D,1),oe[e.TEXTURE_CUBE_MAP]=ae(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),oe[e.TEXTURE_2D_ARRAY]=ae(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),oe[e.TEXTURE_3D]=ae(e.TEXTURE_3D,e.TEXTURE_3D,1,1),o.setClear(0,0,0,1),s.setClear(1),c.setClear(0),se(e.DEPTH_TEST),s.setFunc(3),he(!1),ge(1),se(e.CULL_FACE),V(0);function se(t){d[t]!==!0&&(e.enable(t),d[t]=!0)}function ce(t){d[t]!==!1&&(e.disable(t),d[t]=!1)}function le(t,n){return p[t]!==n&&(e.bindFramebuffer(t,n),p[t]=n,t===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=n),!0)}function B(t,n){let r=h,i=!1;if(t){r=m.get(n),r===void 0&&(r=[],m.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function de(t){return g!==t&&(e.useProgram(t),g=t,!0)}let fe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};fe[103]=e.MIN,fe[104]=e.MAX;let pe={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function V(t,n,r,a,o,s,c,l,u,d){if(t===0)_===!0&&(ce(e.BLEND),_=!1);else if(_===!1&&(se(e.BLEND),_=!0),t!==5){if(t!==v||d!==O){if((y!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,S=100),d)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:i(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:i(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:i(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:i(`WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),D=0,v=t,O=d}}else o||=n,s||=r,c||=a,(n!==y||o!==S)&&(e.blendEquationSeparate(fe[n],fe[o]),y=n,S=o),(r!==b||a!==x||s!==C||c!==w)&&(e.blendFuncSeparate(pe[r],pe[a],pe[s],pe[c]),b=r,x=a,C=s,w=c),(l.equals(T)===!1||u!==D)&&(e.blendColor(l.r,l.g,l.b,u),T.copy(l),D=u),v=t,O=!1}function me(t,n){t.side===2?ce(e.CULL_FACE):se(e.CULL_FACE);let r=t.side===1;n&&(r=!r),he(r),t.blending===1&&t.transparent===!1?V(0):V(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),s.setFunc(t.depthFunc),s.setTest(t.depthTest),s.setMask(t.depthWrite),o.setMask(t.colorWrite);let i=t.stencilWrite;c.setTest(i),i&&(c.setMask(t.stencilWriteMask),c.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),c.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),ve(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?se(e.SAMPLE_ALPHA_TO_COVERAGE):ce(e.SAMPLE_ALPHA_TO_COVERAGE)}function he(t){k!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),k=t)}function ge(t){t===0?ce(e.CULL_FACE):(se(e.CULL_FACE),t!==A&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),A=t}function _e(t){t!==ee&&(M&&e.lineWidth(t),ee=t)}function ve(t,n,r){t?(se(e.POLYGON_OFFSET_FILL),(j!==n||te!==r)&&(j=n,te=r,s.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ce(e.POLYGON_OFFSET_FILL)}function ye(t){t?se(e.SCISSOR_TEST):ce(e.SCISSOR_TEST)}function be(t){t===void 0&&(t=e.TEXTURE0+ne-1),F!==t&&(e.activeTexture(t),F=t)}function xe(t,n,r){r===void 0&&(r=F===null?e.TEXTURE0+ne-1:F);let i=re[r];i===void 0&&(i={type:void 0,texture:void 0},re[r]=i),(i.type!==t||i.texture!==n)&&(F!==r&&(e.activeTexture(r),F=r),e.bindTexture(t,n||oe[t]),i.type=t,i.texture=n)}function Se(){let t=re[F];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function Ce(){try{e.compressedTexImage2D(...arguments)}catch(e){i(`WebGLState:`,e)}}function we(){try{e.compressedTexImage3D(...arguments)}catch(e){i(`WebGLState:`,e)}}function Te(){try{e.texSubImage2D(...arguments)}catch(e){i(`WebGLState:`,e)}}function Ee(){try{e.texSubImage3D(...arguments)}catch(e){i(`WebGLState:`,e)}}function De(){try{e.compressedTexSubImage2D(...arguments)}catch(e){i(`WebGLState:`,e)}}function Oe(){try{e.compressedTexSubImage3D(...arguments)}catch(e){i(`WebGLState:`,e)}}function ke(){try{e.texStorage2D(...arguments)}catch(e){i(`WebGLState:`,e)}}function Ae(){try{e.texStorage3D(...arguments)}catch(e){i(`WebGLState:`,e)}}function je(){try{e.texImage2D(...arguments)}catch(e){i(`WebGLState:`,e)}}function Me(){try{e.texImage3D(...arguments)}catch(e){i(`WebGLState:`,e)}}function Ne(t){return f[t]===void 0?e.getParameter(t):f[t]}function Pe(t,n){f[t]!==n&&(e.pixelStorei(t,n),f[t]=n)}function Fe(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))}function Ie(t){R.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),R.copy(t))}function H(t,n){let r=u.get(n);r===void 0&&(r=new WeakMap,u.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Le(t,n,r){let i=u.get(n).get(t);l[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),l[i]=r)}function U(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),s.setReversed(!1),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),d={},f={},F=null,re={},p={},l={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new z(0,0,0),D=0,O=!1,k=null,A=null,ee=null,j=null,te=null,ie.set(0,0,e.canvas.width,e.canvas.height),R.set(0,0,e.canvas.width,e.canvas.height),o.reset(),s.reset(),c.reset()}return{buffers:{color:o,depth:s,stencil:c},enable:se,disable:ce,bindFramebuffer:le,drawBuffers:B,useProgram:de,setBlending:V,setMaterial:me,setFlipSided:he,setCullFace:ge,setLineWidth:_e,setPolygonOffset:ve,setScissorTest:ye,activeTexture:be,bindTexture:xe,unbindTexture:Se,compressedTexImage2D:Ce,compressedTexImage3D:we,texImage2D:je,texImage3D:Me,pixelStorei:Pe,getParameter:Ne,updateUBOMapping:H,uniformBlockBinding:Le,texStorage2D:ke,texStorage3D:Ae,texSubImage2D:Te,texSubImage3D:Ee,compressedTexSubImage2D:De,compressedTexSubImage3D:Oe,scissor:Fe,viewport:Ie,reset:U}}function li(e,t,n,r,a,o,s){let c=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,l=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),u=new ke,d=new WeakMap,f=new Set,p,m=new WeakMap,g=new Set,_=new FinalizationRegistry(e=>g.delete(e)),y=!1;try{y=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function b(e,t){return y?new OffscreenCanvas(e,t):nt(`canvas`)}function x(e,t,n){let r=1,i=Ie(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);p===void 0&&(p=b(n,a));let o=t?b(n,a):p;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),He(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&He(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function S(e){return e.generateMipmaps}function C(t){e.generateMipmap(t)}function w(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function T(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];He(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&(c=t.get(`EXT_texture_norm16`),c||He(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?ce:qe.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function E(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,He(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function O(e,t){return S(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function k(e){let t=new WeakRef(e);r.get(e).__ref=t,g.add(t),_.register(e,t,t)}function A(e){let t=r.get(e).__ref;t!==void 0&&(g.delete(t),_.unregister(t))}function ee(e){te(e.target)}function j(e){ne(e.target)}function te(e){e.removeEventListener(`dispose`,ee),A(e),N(e),e.isVideoTexture&&d.delete(e),e.isHTMLTexture&&f.delete(e)}function ne(e){e.removeEventListener(`dispose`,j),A(e),F(e)}function M(){for(let e of g){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ne(t):te(t))}g.clear(),f.clear()}function N(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=m.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&P(e),Object.keys(i).length===0&&m.delete(n)}r.remove(e)}function P(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=m.get(i);delete a[n.__cacheKey],s.memory.textures--}function F(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&te(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),s.memory.textures--),r.remove(a[t])}r.remove(t)}let re=0;function I(){re=0}function L(){return re}function ie(e){re=e}function R(){let e=re;return e>=a.maxTextures&&He(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+a.maxTextures),re+=1,e}function ae(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function oe(t,i){let a=r.get(t);if(t.isVideoTexture&&Pe(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)He(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)He(`WebGLRenderer: Texture marked for update but image is incomplete`);else{_e(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function z(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?_e(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))}function le(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?_e(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)}function ue(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?ve(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let B={[Ee]:e.REPEAT,[xe]:e.CLAMP_TO_EDGE,[ze]:e.MIRRORED_REPEAT},de={[K]:e.NEAREST,[Ne]:e.NEAREST_MIPMAP_NEAREST,[pe]:e.NEAREST_MIPMAP_LINEAR,[Ve]:e.LINEAR,[se]:e.LINEAR_MIPMAP_NEAREST,[v]:e.LINEAR_MIPMAP_LINEAR},fe={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function V(n,i){if(i.type===1015&&t.has(`OES_texture_float_linear`)===!1&&(i.magFilter===1006||i.magFilter===1007||i.magFilter===1005||i.magFilter===1008||i.minFilter===1006||i.minFilter===1007||i.minFilter===1005||i.minFilter===1008)&&He(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),e.texParameteri(n,e.TEXTURE_WRAP_S,B[i.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,B[i.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,B[i.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,de[i.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,de[i.minFilter]),i.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,fe[i.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(i.magFilter===1003||i.minFilter!==1005&&i.minFilter!==1008||i.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(i.anisotropy>1||r.get(i).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(i.anisotropy,a.getMaxAnisotropy())),r.get(i).__currentAnisotropy=i.anisotropy}}}function me(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ee),k(n));let i=n.source,a=m.get(i);a===void 0&&(a={},m.set(i,a));let o=ae(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},s.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&P(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function he(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ge(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=he(n.start,r.width,4),c=he(t.start,r.width,4);n.start<=i+1&&a===c&&he(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function _e(t,i,s){let c=e.TEXTURE_2D;(i.isDataArrayTexture||i.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),i.isData3DTexture&&(c=e.TEXTURE_3D);let l=me(t,i),u=i.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let d=r.get(u);if(u.version!==d.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&i.image instanceof ImageBitmap)){let t=qe.getPrimaries(qe.workingColorSpace),r=i.colorSpace===``?null:qe.getPrimaries(i.colorSpace),a=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment);let t=x(i.image,!1,a.maxTextureSize);t=Fe(i,t);let r=o.convert(i.format,i.colorSpace),p=o.convert(i.type),m=T(i.internalFormat,r,p,i.normalized,i.colorSpace,i.isVideoTexture);V(c,i);let g,_=i.mipmaps,v=i.isVideoTexture!==!0,y=d.__version===void 0||l===!0,b=u.dataReady,w=O(i,t);if(i.isDepthTexture)m=E(i.format===D,i.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,m,t.width,t.height):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,null));else if(i.isDataTexture){if(_.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,w,m,_[0].width,_[0].height);for(let t=0,i=_.length;t<i;t++)g=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,p,g.data):n.texImage2D(e.TEXTURE_2D,t,m,g.width,g.height,0,r,p,g.data);i.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,w,m,t.width,t.height),b&&ge(i,t,r,p)):n.texImage2D(e.TEXTURE_2D,0,m,t.width,t.height,0,r,p,t.data)}else if(i.isCompressedTexture){if(i.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,w,m,_[0].width,_[0].height,t.depth);for(let a=0,o=_.length;a<o;a++)if(g=_[a],i.format!==1023){if(r!==null){if(v){if(b){if(i.layerUpdates.size>0){let t=h(g.width,g.height,i.format,i.type);for(let o of i.layerUpdates){let i=g.data.subarray(o*t/g.data.BYTES_PER_ELEMENT,(o+1)*t/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,a,0,0,o,g.width,g.height,1,r,i)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,a,0,0,0,g.width,g.height,t.depth,r,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,a,m,g.width,g.height,t.depth,0,g.data,0,0)}else He(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,a,0,0,0,g.width,g.height,t.depth,r,p,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,a,m,g.width,g.height,t.depth,0,r,p,g.data);i.layerUpdates.size>0&&i.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,w,m,_[0].width,_[0].height);for(let t=0,a=_.length;t<a;t++)g=_[t],i.format===1023?v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,p,g.data):n.texImage2D(e.TEXTURE_2D,t,m,g.width,g.height,0,r,p,g.data):r===null?He(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,r,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,g.width,g.height,0,g.data)}}else if(i.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,w,m,t.width,t.height,t.depth),b){if(i.layerUpdates.size>0){let a=h(t.width,t.height,i.format,i.type);for(let o of i.layerUpdates){let i=t.data.subarray(o*a/t.data.BYTES_PER_ELEMENT,(o+1)*a/t.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,o,t.width,t.height,1,r,p,i)}i.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,t.width,t.height,t.depth,0,r,p,t.data)}else if(i.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,w,m,t.width,t.height,t.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,t.width,t.height,t.depth,r,p,t.data)):n.texImage3D(e.TEXTURE_3D,0,m,t.width,t.height,t.depth,0,r,p,t.data);else if(i.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,w,m,t.width,t.height);else{let i=t.width,a=t.height;for(let t=0;t<w;t++)n.texImage2D(e.TEXTURE_2D,t,m,i,a,0,r,p,null),i>>=1,a>>=1}}}else if(i.isHTMLTexture){if(`texElementImage2D`in e){let n=e.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),t.parentNode!==n){n.appendChild(t),f.add(i),n.onpaint=e=>{let t=e.changedElements;for(let e of f)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(e.texElementImage2D.length===3)e.texElementImage2D(e.TEXTURE_2D,e.RGBA8,t);else{let n=e.RGBA,r=e.RGBA,i=e.UNSIGNED_BYTE;e.texElementImage2D(e.TEXTURE_2D,0,n,r,i,t)}e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(v&&y){let t=Ie(_[0]);n.texStorage2D(e.TEXTURE_2D,w,m,t.width,t.height)}for(let t=0,i=_.length;t<i;t++)g=_[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,r,p,g):n.texImage2D(e.TEXTURE_2D,t,m,r,p,g);i.generateMipmaps=!1}else if(v){if(y){let r=Ie(t);n.texStorage2D(e.TEXTURE_2D,w,m,r.width,r.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,r,p,t)}else n.texImage2D(e.TEXTURE_2D,0,m,r,p,t);S(i)&&i.mipmapsAutoUpdate===!0&&C(c),d.__version=u.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function ve(t,i,s){if(i.image.length!==6)return;let c=me(t,i),l=i.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=qe.getPrimaries(qe.workingColorSpace),r=i.colorSpace===``?null:qe.getPrimaries(i.colorSpace),d=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=i.isCompressedTexture||i.image[0].isCompressedTexture,p=i.image[0]&&i.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=x(i.image[e],!0,a.maxCubemapSize):m[e]=p?i.image[e].image:i.image[e],m[e]=Fe(i,m[e]);let h=m[0],g=o.convert(i.format,i.colorSpace),_=o.convert(i.type),v=T(i.internalFormat,g,_,i.normalized,i.colorSpace),y=i.isVideoTexture!==!0,b=u.__version===void 0||c===!0,w=l.dataReady,k=O(i,h);V(e.TEXTURE_CUBE_MAP,i);let A;if(i.isDepthTexture){if(v=E(i.format===D,i.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,k,v,h.width,h.height);for(let t=0;t<6;t++){A=m[t].mipmaps;for(let r=0;r<A.length;r++){let a=A[r];i.format===1023?y?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,_,a.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,g,_,a.data):g===null?He(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?w&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,a.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,a.data)}}}else{if(A=i.mipmaps,y&&b){A.length>0&&k++;let t=Ie(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,k,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<A.length;r++){let i=A[r].image[t].image;y?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<A.length;r++){let i=A[r];y?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}S(i)&&i.mipmapsAutoUpdate===!0&&C(e.TEXTURE_CUBE_MAP),u.__version=l.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function ye(t,i,a,s,l,u){let d=o.convert(a.format,a.colorSpace),f=o.convert(a.type),p=T(a.internalFormat,d,f,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),Me(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,s,l,h.__webglTexture,0,je(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,s,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function be(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=E(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;Me(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,je(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,je(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],s=o.convert(a.format,a.colorSpace),l=o.convert(a.type),u=T(a.internalFormat,s,l,a.normalized,a.colorSpace);Me(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,je(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,je(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Se(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?ue(i.depthTexture,0):oe(i.depthTexture,0);let u=s.__webglTexture,d=je(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)Me(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)Me(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function Ce(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)Se(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?Se(i.__webglFramebuffer[0],t,0):Se(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),be(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),be(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}function we(t,n,i){let a=r.get(t);n!==void 0&&ye(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&Ce(t)}function Te(t){let i=t.texture,a=r.get(t),c=r.get(i);t.addEventListener(`dispose`,j),k(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,s.memory.textures++),u){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),s.memory.textures++)}if(t.samples>0&&Me(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=o.convert(r.format,r.colorSpace),s=o.convert(r.type),c=T(r.internalFormat,i,s,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=je(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),be(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),V(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)ye(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else ye(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);S(i)?C(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,o=l.length;i<o;i++){let o=l[i],s=r.get(o),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,s.__webglTexture),V(c,o),ye(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,c,0),S(o)&&C(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),V(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)ye(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else ye(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);S(i)?C(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&Ce(t)}function De(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(S(a)&&a.mipmapsAutoUpdate===!0){let t=w(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),C(t),n.unbindTexture()}}}let Oe=[];function Ae(t){if(t.samples>0){if(Me(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),l===!0&&(Oe.length=0,Oe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&Oe.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,Oe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&l){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}}function je(e){return Math.min(a.maxSamples,e.samples)}function Me(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Pe(e){let t=s.render.frame;d.get(e)!==t&&(d.set(e,t),e.update())}function Fe(e,t){let n=e.colorSpace,r=e.format,a=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(qe.getTransfer(n)===`srgb`?(r!==1023||a!==1009)&&He(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):i(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ie(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(u.width=e.naturalWidth||e.width,u.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(u.width=e.displayWidth,u.height=e.displayHeight):(u.width=e.width,u.height=e.height),u}this.allocateTextureUnit=R,this.resetTextureUnits=I,this.getTextureUnits=L,this.setTextureUnits=ie,this.setTexture2D=oe,this.setTexture2DArray=z,this.setTexture3D=le,this.setTextureCube=ue,this.rebindTextures=we,this.setupRenderTarget=Te,this.updateRenderTargetMipmap=De,this.updateMultisampleRenderTarget=Ae,this.setupDepthRenderbuffer=Ce,this.setupFrameBufferTexture=ye,this.useMultisampledRTT=Me,this.dispose=M}function ui(e,t){function n(n,r=``){let i,a=qe.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var di=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fi=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,pi=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new k(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new Fe({vertexShader:di,fragmentShader:fi,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new q(new Ie(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},mi=class extends T{constructor(e,t){super();let n=this,r=null,i=1,a=null,s=`local-floor`,u=1,d=null,p=null,m=null,h=null,g=null,v=null,y=typeof XRWebGLBinding<`u`,b=new pi,x={},S=t.getContextAttributes(),C=null,w=null,T=[],O=[],A=new ke,ee=null,j=null,te=new be;te.viewport=new E;let ne=new be;ne.viewport=new E;let M=[te,ne],P=new Me,re=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=T[e];return t===void 0&&(t=new _,T[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=T[e];return t===void 0&&(t=new _,T[e]=t),t.getGripSpace()},this.getHand=function(e){let t=T[e];return t===void 0&&(t=new _,T[e]=t),t.getHandSpace()};function L(e){let t=O.indexOf(e.inputSource);if(t===-1)return;let n=T[t];n!==void 0&&(n.update(e.inputSource,e.frame,d||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ie(){r.removeEventListener(`select`,L),r.removeEventListener(`selectstart`,L),r.removeEventListener(`selectend`,L),r.removeEventListener(`squeeze`,L),r.removeEventListener(`squeezestart`,L),r.removeEventListener(`squeezeend`,L),r.removeEventListener(`end`,ie),r.removeEventListener(`inputsourceschange`,R);for(let e=0;e<T.length;e++){let t=O[e];t!==null&&(O[e]=null,T[e].disconnect(t))}re=null,I=null,b.reset();for(let e in x)delete x[e];if(e.setRenderTarget(C),g=null,h=null,m=null,r=null,w=null,z.stop(),n.isPresenting=!1,e.setPixelRatio(ee),e.setSize(A.width,A.height,!1),j!==null){let e=j.camera;e.fov=j.fov,e.zoom=j.zoom,e.updateProjectionMatrix(),j=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&He(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&He(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return d||a},this.setReferenceSpace=function(e){d=e},this.getBaseLayer=function(){return h===null?g:h},this.getBinding=function(){return m===null&&y&&(m=new XRWebGLBinding(r,t)),m},this.getFrame=function(){return v},this.getSession=function(){return r},this.setSession=async function(p){if(r=p,r!==null){if(C=e.getRenderTarget(),r.addEventListener(`select`,L),r.addEventListener(`selectstart`,L),r.addEventListener(`selectend`,L),r.addEventListener(`squeeze`,L),r.addEventListener(`squeezestart`,L),r.addEventListener(`squeezeend`,L),r.addEventListener(`end`,ie),r.addEventListener(`inputsourceschange`,R),S.xrCompatible!==!0&&await t.makeXRCompatible(),ee=e.getPixelRatio(),e.getSize(A),y&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,s=null;S.depth&&(s=S.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=S.stencil?D:c,a=S.stencil?F:l);let u={colorFormat:t.RGBA8,depthFormat:s,scaleFactor:i};m=this.getBinding(),h=m.createProjectionLayer(u),r.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),w=new f(h.textureWidth,h.textureHeight,{format:N,type:o,depthTexture:new Ae(h.textureWidth,h.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:S.stencil,colorSpace:e.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let n={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:i};g=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:g}),e.setPixelRatio(1),e.setSize(g.framebufferWidth,g.framebufferHeight,!1),w=new f(g.framebufferWidth,g.framebufferHeight,{format:N,type:o,colorSpace:e.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:g.ignoreDepthValues===!1,resolveStencilBuffer:g.ignoreDepthValues===!1,storeMultisampledDepthBuffer:g.ignoreDepthValues===!1,storeMultisampledStencilBuffer:g.ignoreDepthValues===!1})}w.isXRRenderTarget=!0,this.setFoveation(u),d=null,a=await r.requestReferenceSpace(s),z.setContext(r),z.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return b.getDepthTexture()};function R(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=O.indexOf(n);r>=0&&(O[r]=null,T[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=O.indexOf(n);if(r===-1){for(let e=0;e<T.length;e++)if(e>=O.length){O.push(n),r=e;break}else if(O[e]===null){O[e]=n,r=e;break}if(r===-1)break}let i=T[r];i&&i.connect(n)}}function ae(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;b.texture!==null&&(b.depthNear>0&&(t=b.depthNear),b.depthFar>0&&(n=b.depthFar)),P.near=ne.near=te.near=t,P.far=ne.far=te.far=n,(re!==P.near||I!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),re=P.near,I=P.far),P.layers.mask=e.layers.mask|6,te.layers.mask=P.layers.mask&-5,ne.layers.mask=P.layers.mask&-3;let i=e.parent,a=P.cameras;ae(P,i);for(let e=0;e<a.length;e++)ae(a[e],i);P.projectionMatrix.copy(te.projectionMatrix),P.projectionMatrixInverse.copy(te.projectionMatrixInverse),j===null&&e.isPerspectiveCamera&&(j={camera:e,fov:e.fov,zoom:e.zoom}),oe(e,P,i)};function oe(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=Ye*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(h!==null||g!==null)return u},this.setFoveation=function(e){u=e,h!==null&&(h.fixedFoveation=e),g!==null&&g.fixedFoveation!==void 0&&(g.fixedFoveation=e)},this.hasDepthSensing=function(){return b.texture!==null},this.getDepthSensingMesh=function(){return b.getMesh(P)},this.getCameraTexture=function(e){return x[e]};let se=null;function ce(t,i){if(p=i.getViewerPose(d||a),v=i,p!==null){let t=p.views;g!==null&&(e.setRenderTargetFramebuffer(w,g.framebuffer),e.setRenderTarget(w));let i=!1;t.length!==P.cameras.length&&(P.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(g!==null)a=g.getViewport(r);else{let t=m.getViewSubImage(h,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(w,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(w))}let o=M[n];o===void 0&&(o=new be,o.layers.enable(n),o.viewport=new E,M[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(P.matrix.copy(o.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),i===!0&&P.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&y){m=n.getBinding();let e=m.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&b.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&y){e.state.unbindTexture(),m=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=x[n];e||(e=new k,x[n]=e);let t=m.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<T.length;e++){let t=O[e],n=T[e];t!==null&&n!==void 0&&n.update(t,i,d||a)}se&&se(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),v=null}let z=new ft;z.setAnimationLoop(ce),this.setAnimationLoop=function(e){se=e},this.dispose=function(){}}},hi=new _e,gi=new e;gi.set(-1,0,0,0,1,0,0,0,1);function _i(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,I(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(hi.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(gi),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function vi(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=o[e],r=h(t,s),i=n%16,a=i%r.boundary,l=i+a;n+=a,l!==0&&16-l<r.storage&&(n+=16-l),e===0&&(c=n),n+=r.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?He(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):He(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var yi=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),bi=null;function xi(){return bi===null&&(bi=new u(yi,16,16,t,m),bi.name=`DFG_LUT`,bi.minFilter=Ve,bi.magFilter=Ve,bi.wrapS=xe,bi.wrapT=xe,bi.generateMipmaps=!1,bi.needsUpdate=!0),bi}var Si=class{constructor(e={}){let{canvas:t=te(),context:n=null,depth:a=!0,stencil:c=!1,alpha:u=!1,antialias:d=!1,premultipliedAlpha:p=!0,preserveDrawingBuffer:h=!1,powerPreference:g=`default`,failIfMajorPerformanceCaveat:_=!1,reversedDepthBuffer:y=!1,outputBufferType:b=o}=e;this.isWebGLRenderer=!0;let S;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=n.getContextAttributes().alpha}else S=u;let C=b,T=new Set([s,ge,Ue]),D=new Set([o,l,r,F,O,je]),k=new Uint32Array(4),ee=new Int32Array(4),ne={textures:[],min:[],max:[],resolution:[]},M=null,N=null,P=[],re=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let L=this,ie=!1,R=null,oe=null,se=null,ce=null;this._outputColorSpace=me;let le=0,ue=0,B=null,de=-1,fe=null,pe=new E,V=new E,he=null,ve=new z(0),ye=0,be=t.width,xe=t.height,Se=1,Ce=null,we=null,Te=new E(0,0,be,xe),Ee=new E(0,0,be,xe),De=!1,Oe=new j,ke=new tt,Ae=!1,Me=!1,Ne=new _e,Pe=new w,Fe=new E,Ie={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},H=!1;function Le(){return B===null?Se:1}let U=n;function Re(e,n){return t.getContext(e,n)}let ze,Be,W,Ve,G,K,We,q,Ge,Ke,Je,Ye,Xe,Ze,Qe,$e,et,nt,rt,it,at,ot,st;try{let e={alpha:!0,depth:a,stencil:c,antialias:d,premultipliedAlpha:p,preserveDrawingBuffer:h,powerPreference:g,failIfMajorPerformanceCaveat:_};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,ut,!1),t.addEventListener(`webglcontextrestored`,dt,!1),t.addEventListener(`webglcontextcreationerror`,J,!1),U===null){let t=`webgl2`;if(U=Re(t,e),U===null)throw Re(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ct()}catch(e){throw t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,J,!1),i(`WebGLRenderer: `+e.message),e}function ct(){ze=new Vt(U),ze.init(),at=new ui(U,ze),Be=new xt(U,ze,e,at),W=new ci(U,ze),Be.reversedDepthBuffer&&y&&W.buffers.depth.setReversed(!0),oe=U.createFramebuffer(),se=U.createFramebuffer(),ce=U.createFramebuffer(),Ve=new Wt(U),G=new Hr,K=new li(U,ze,W,G,Be,at,Ve),We=new Bt(L),q=new pt(U),ot=new yt(U,q),Ge=new Ht(U,q,Ve,ot),Ke=new Kt(U,Ge,q,ot,Ve),nt=new Gt(U,Be,K),Qe=new St(G),Je=new Vr(L,We,ze,Be,ot,Qe),Ye=new _i(L,G),Xe=new Kr,Ze=new $r(ze),et=new vt(L,We,W,Ke,S,p),$e=new si(L,Ke,Be),st=new vi(U,Ve,Be,W),rt=new bt(U,ze,Ve),it=new Ut(U,ze,Ve),Ve.programs=Je.programs,L.capabilities=Be,L.extensions=ze,L.properties=G,L.renderLists=Xe,L.shadowMap=$e,L.state=W,L.info=Ve}C!==1009&&(I=new Jt(C,t.width,t.height,d,a,c));let lt=new mi(L,U);this.xr=lt,this.getContext=function(){return U},this.getContextAttributes=function(){return U.getContextAttributes()},this.forceContextLoss=function(){let e=ze.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ze.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return Se},this.setPixelRatio=function(e){e!==void 0&&(Se=e,this.setSize(be,xe,!1))},this.getSize=function(e){return e.set(be,xe)},this.setSize=function(e,n,r=!0){lt.isPresenting?He(`WebGLRenderer: Can't change size while VR device is presenting.`):(be=e,xe=n,t.width=Math.floor(e*Se),t.height=Math.floor(n*Se),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(be*Se,xe*Se).floor()},this.setDrawingBufferSize=function(e,n,r){be=e,xe=n,Se=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(C===1009)i(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){He(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}I.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(pe)},this.getViewport=function(e){return e.copy(Te)},this.setViewport=function(e,t,n,r){e.isVector4?Te.set(e.x,e.y,e.z,e.w):Te.set(e,t,n,r),W.viewport(pe.copy(Te).multiplyScalar(Le()).round())},this.getScissor=function(e){return e.copy(Ee)},this.setScissor=function(e,t,n,r){e.isVector4?Ee.set(e.x,e.y,e.z,e.w):Ee.set(e,t,n,r),W.scissor(V.copy(Ee).multiplyScalar(Le()).round())},this.getScissorTest=function(){return De},this.setScissorTest=function(e){W.setScissorTest(De=e)},this.setOpaqueSort=function(e){Ce=e},this.setTransparentSort=function(e){we=e},this.getClearColor=function(e){return e.copy(et.getClearColor())},this.setClearColor=function(){et.setClearColor(...arguments)},this.getClearAlpha=function(){return et.getClearAlpha()},this.setClearAlpha=function(){et.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(B!==null){let t=B.texture.format;e=T.has(t)}if(e){let e=B.texture.type,t=D.has(e),n=et.getClearColor(),r=et.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(k[0]=i,k[1]=a,k[2]=o,k[3]=r,U.clearBufferuiv(U.COLOR,0,k)):(ee[0]=i,ee[1]=a,ee[2]=o,ee[3]=r,U.clearBufferiv(U.COLOR,0,ee))}else r|=U.COLOR_BUFFER_BIT}t&&(r|=U.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=U.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),r!==0&&U.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),R=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,ut,!1),t.removeEventListener(`webglcontextrestored`,dt,!1),t.removeEventListener(`webglcontextcreationerror`,J,!1),et.dispose(),Xe.dispose(),Ze.dispose(),K.dispose(),G.dispose(),We.dispose(),Ke.dispose(),Ge.dispose(),ot.dispose(),st.dispose(),Je.dispose(),lt.dispose(),lt.removeEventListener(`sessionstart`,wt),lt.removeEventListener(`sessionend`,Tt),Et.stop()};function ut(e){e.preventDefault(),ae(`WebGLRenderer: Context Lost.`),ie=!0}function dt(){ae(`WebGLRenderer: Context Restored.`),ie=!1;let e=Ve.autoReset,t=$e.enabled,n=$e.autoUpdate,r=$e.needsUpdate,i=$e.type;ct(),Ve.autoReset=e,$e.enabled=t,$e.autoUpdate=n,$e.needsUpdate=r,$e.type=i}function J(e){i(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Y(e){let t=e.target;t.removeEventListener(`dispose`,Y),mt(t)}function mt(e){ht(e),G.remove(e)}function ht(e){let t=G.get(e).programs;t!==void 0&&(t.forEach(function(e){Je.releaseProgram(e)}),e.isShaderMaterial&&Je.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ie);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=Lt(e,t,n,r,i);W.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ge.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;ot.setup(i,r,s,n,c);let h,g=rt;if(c!==null&&(h=q.get(c),g=it,g.setIndex(h)),i.isMesh)r.wireframe===!0?(W.setLineWidth(r.wireframeLinewidth*Le()),g.setMode(U.LINES)):g.setMode(U.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),W.setLineWidth(e*Le()),i.isLineSegments?g.setMode(U.LINES):i.isLineLoop?g.setMode(U.LINE_LOOP):g.setMode(U.LINE_STRIP)}else i.isPoints?g.setMode(U.POINTS):i.isSprite&&g.setMode(U.TRIANGLES);if(i.isBatchedMesh){if(ze.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?q.get(c).bytesPerElement:1,o=G.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(U,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function gt(e,t,n,r){R!==null&&e.isNodeMaterial&&R.setObject(r,e),Ae===!0&&Qe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Nt(e,t,r),e.side=0,e.needsUpdate=!0,Nt(e,t,r),e.side=2):Nt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),R!==null&&R.renderStart(e,t,n),N=Ze.get(n),N.init(t),re.push(N),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),N.setupLights(),R!==null&&R.updateLights(N.state.lightsArray),Me=this.localClippingEnabled,Ae=Qe.init(this.clippingPlanes,Me),Ae===!0&&Qe.setGlobalState(this.clippingPlanes,t),R!==null&&$e.render(N.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];gt(o,n,t,e),r.add(o)}else gt(i,n,t,e),r.add(i)}}),N=re.pop(),R!==null&&R.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=G.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ze.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let _t=null;function Ct(e){_t&&_t(e)}function wt(){Et.stop()}function Tt(){Et.start()}let Et=new ft;Et.setAnimationLoop(Ct),typeof self<`u`&&Et.setContext(self),this.setAnimationLoop=function(e){_t=e,lt.setAnimationLoop(e),e===null?Et.stop():Et.start()},lt.addEventListener(`sessionstart`,wt),lt.addEventListener(`sessionend`,Tt),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){i(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ie===!0)return;R!==null&&R.renderStart(e,t);let n=lt.enabled===!0&&lt.isPresenting===!0,r=I!==null&&(B===null||n)&&I.begin(L,B);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(t),t=lt.getCamera()),e.isScene===!0&&e.onBeforeRender(L,e,t,B),N=Ze.get(e,re.length),N.init(t),N.state.textureUnits=K.getTextureUnits(),re.push(N),Ne.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?ke.setFromArrayCamera(t):Oe.setFromProjectionMatrix(Ne,A,t.reversedDepth),Me=this.localClippingEnabled,Ae=Qe.init(this.clippingPlanes,Me),M=Xe.get(e,P.length),M.init(),P.push(M),this.info.render.frame++,lt.enabled===!0&&lt.isPresenting===!0){let e=L.xr.getDepthSensingMesh();e!==null&&Dt(e,t,-1/0,L.sortObjects)}Dt(e,t,0,L.sortObjects),M.finish(),R!==null&&R.updateLights(N.state.lightsArray),L.sortObjects===!0&&M.sort(Ce,we),H=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,H&&et.addToRenderList(M,e),this.info.autoReset===!0&&this.info.reset(),Ae===!0&&Qe.beginShadows();let a=N.state.shadowsArray;if($e.render(a,e,t),Ae===!0&&Qe.endShadows(),(r&&I.hasRenderPass())===!1){let n=M.opaque,r=M.transmissive;if(N.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++){let a=i[t];kt(n,r,e,a)}H&&et.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];Ot(M,e,n,n.viewport)}}else r.length>0&&kt(n,r,e,t),H&&et.render(e),Ot(M,e,t)}B!==null&&ue===0&&(K.updateMultisampleRenderTarget(B),K.updateRenderTargetMipmap(B)),r&&I.end(L),e.isScene===!0&&e.onAfterRender(L,e,t),ot.resetDefaultState(),de=-1,fe=null,re.pop(),re.length>0?(N=re[re.length-1],K.setTextureUnits(N.state.textureUnits),Ae===!0&&Qe.setGlobalState(L.clippingPlanes,N.state.camera)):N=null,P.pop(),M=P.length>0?P[P.length-1]:null,R!==null&&R.renderEnd()};function Dt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)N.pushLight(e),e.castShadow&&N.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?ke:Oe;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Fe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ne);let i=Ke.update(e),a=e.material;a.visible&&M.push(e,i,a,n,Fe.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?ke:Oe;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=Ke.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Fe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Fe.copy(e.boundingSphere.center)),Fe.applyMatrix4(e.matrixWorld).applyMatrix4(Ne)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&M.push(e,i,c,n,Fe.z,s,t)}}else a.visible&&M.push(e,i,a,n,Fe.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Dt(i[e],t,n,r)}function Ot(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;N.setupLightsView(n),Ae===!0&&Qe.setGlobalState(L.clippingPlanes,n),r&&W.viewport(pe.copy(r)),i.length>0&&At(i,t,n),a.length>0&&At(a,t,n),o.length>0&&At(o,t,n),W.buffers.depth.setTest(!0),W.buffers.depth.setMask(!0),W.buffers.color.setMask(!0),W.setPolygonOffset(!1)}function kt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(N.state.transmissionRenderTarget[r.id]===void 0){let e=ze.has(`EXT_color_buffer_half_float`)||ze.has(`EXT_color_buffer_float`);N.state.transmissionRenderTarget[r.id]=new f(1,1,{generateMipmaps:!0,type:e?m:o,minFilter:v,samples:Math.max(4,Be.samples),stencilBuffer:c,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:qe.workingColorSpace})}let i=N.state.transmissionRenderTarget[r.id],a=r.viewport||pe;i.setSize(a.z*L.transmissionResolutionScale,a.w*L.transmissionResolutionScale);let s=L.getRenderTarget(),l=L.getActiveCubeFace(),u=L.getActiveMipmapLevel();L.setRenderTarget(i),L.getClearColor(ve),ye=L.getClearAlpha(),ye<1&&L.setClearColor(16777215,.5),L.clear(),H&&et.render(n);let d=L.toneMapping;L.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),N.setupLightsView(r),Ae===!0&&Qe.setGlobalState(L.clippingPlanes,r),At(e,n,r),K.updateMultisampleRenderTarget(i),K.updateRenderTargetMipmap(i),ze.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,jt(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(K.updateMultisampleRenderTarget(i),K.updateRenderTargetMipmap(i))}L.setRenderTarget(s,l,u),L.setClearColor(ve,ye),p!==void 0&&(r.viewport=p),L.toneMapping=d}function At(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&jt(o,t,n,s,l,c)}}function jt(e,t,n,r,i,a){R!==null&&i.isNodeMaterial&&R.setObject(e,i),e.onBeforeRender(L,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(L,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,L.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,L.renderBufferDirect(n,t,r,i,e,a),i.side=2):L.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(L,t,n,r,i,a)}function Mt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Nt(e,t,n){t.isScene!==!0&&(t=Ie);let r=G.get(e),i=N.state.lights,a=N.state.shadowsArray,o=i.state.version,s=Je.getParameters(e,i.state,a,t,n,N.state.lightProbeGridArray),c=Je.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=We.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Y),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return It(e,s),d}else s.uniforms=Je.getUniforms(e),R!==null&&e.isNodeMaterial&&R.build(e,n,s),e.onBeforeCompile(s,L),d=Je.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Qe.uniform),It(e,s),r.needsLights=zt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Mt(N.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Pt(e,t,n,r,i){let a=G.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Nt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Ft(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=ir.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function It(e,t){let n=G.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function Lt(e,t,n,r,i){t.isScene!==!0&&(t=Ie),K.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=B===null?L.outputColorSpace:B.isXRRenderTarget===!0?B.texture.colorSpace:qe.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=We.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(B===null||B.isXRRenderTarget===!0)&&(h=L.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=G.get(r),y=N.state.lights;if(Ae===!0&&(Me===!0||e!==fe)){let t=e===fe&&r.id===de;Qe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==Qe.numPlanes||v.numIntersection!==Qe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===Mt(N.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Pt(r,t,i,s,h):Nt(r,t,i),R&&r.isNodeMaterial&&R.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),D=v.uniforms;if(W.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==de&&(de=r.id,w=!0),C||fe!==e){W.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(U,`projectionMatrix`,e.projectionMatrix),E.setValue(U,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(U,Pe.setFromMatrixPosition(e.matrixWorld)),Be.logarithmicDepthBuffer&&E.setValue(U,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(U,`isOrthographic`,e.isOrthographicCamera===!0),fe!==e&&(fe=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(U,`sunShadowMap`,y.state.sunShadowMap,K),y.state.directionalShadowMap.length>0&&E.setValue(U,`directionalShadowMap`,y.state.directionalShadowMap,K),y.state.spotShadowMap.length>0&&E.setValue(U,`spotShadowMap`,y.state.spotShadowMap,K),y.state.pointShadowMap.length>0&&E.setValue(U,`pointShadowMap`,y.state.pointShadowMap,K)),i.isSkinnedMesh){E.setOptional(U,i,`bindMatrix`),E.setOptional(U,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(U,`boneTexture`,e.boneTexture,K))}i.isBatchedMesh&&(E.setOptional(U,i,`batchingTexture`),E.setValue(U,`batchingTexture`,i._matricesTexture,K),E.setOptional(U,i,`batchingIdTexture`),E.setValue(U,`batchingIdTexture`,i._indirectTexture,K),E.setOptional(U,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(U,`batchingColorTexture`,i._colorsTexture,K));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&nt.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(U,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=xi()),w){if(E.setValue(U,`toneMappingExposure`,L.toneMappingExposure),v.needsLights&&Rt(D,T),a&&r.fog===!0&&Ye.refreshFogUniforms(D,a),Ye.refreshMaterialUniforms(D,r,Se,xe,N.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=ne,t=0;for(let n of N.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;D.probesSH.value=e.textures,D.probesMin.value=e.min,D.probesMax.value=e.max,D.probesResolution.value=e.resolution}ir.upload(U,Ft(v),D,K)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(ir.upload(U,Ft(v),D,K),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(U,`center`,i.center),E.setValue(U,`modelViewMatrix`,i.modelViewMatrix),E.setValue(U,`normalMatrix`,i.normalMatrix),E.setValue(U,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];st.update(n,S),st.bind(n,S)}}return S}function Rt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function zt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return le},this.getActiveMipmapLevel=function(){return ue},this.getRenderTarget=function(){return B},this.setRenderTargetTextures=function(e,t,n){let r=G.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),G.get(e.texture).__webglTexture=t,G.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=G.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){B=e,le=t,ue=n;let r=null,i=!1,a=!1;if(e){let o=G.get(e);if(o.__useDefaultFramebuffer!==void 0){W.bindFramebuffer(U.FRAMEBUFFER,o.__webglFramebuffer),pe.copy(e.viewport),V.copy(e.scissor),he=e.scissorTest,W.viewport(pe),W.scissor(V),W.setScissorTest(he),de=-1;return}if(o.__webglFramebuffer===void 0)K.setupRenderTarget(e);else if(o.__hasExternalTextures)K.rebindTextures(e,G.get(e.texture).__webglTexture,G.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&G.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);K.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=G.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&K.useMultisampledRTT(e)===!1?G.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,pe.copy(e.viewport),V.copy(e.scissor),he=e.scissorTest}else pe.copy(Te).multiplyScalar(Se).floor(),V.copy(Ee).multiplyScalar(Se).floor(),he=De;if(n!==0&&(r=oe),W.bindFramebuffer(U.FRAMEBUFFER,r)&&W.drawBuffers(e,r),W.viewport(pe),W.scissor(V),W.setScissorTest(he),i){let r=G.get(e.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=G.get(e.textures[t]);U.framebufferTextureLayer(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=G.get(e.texture);U.framebufferTexture2D(U.FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,t.__webglTexture,n)}de=-1};function qt(e){let t=G.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Be.textureFormatReadable(e.format),t.__typeReadable=Be.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,a,o,s,c=0){if(!(e&&e.isWebGLRenderTarget)){i(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let l=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&s!==void 0&&(l=l[s],Array.isArray(l)&&(l=l[0])),l){W.bindFramebuffer(U.FRAMEBUFFER,l);try{let s=e.textures[c],l=s.format,u=s.type;e.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+c);let d=qt(s);if(d.__formatReadable===!1){i(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(d.__typeReadable===!1){i(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-a&&U.readPixels(t,n,r,a,at.convert(l),at.convert(u),o)}finally{let e=B===null?null:G.get(B).__webglFramebuffer;W.bindFramebuffer(U.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=G.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){W.bindFramebuffer(U.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&U.readBuffer(U.COLOR_ATTACHMENT0+s);let d=qt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=U.createBuffer();U.bindBuffer(U.PIXEL_PACK_BUFFER,f),U.bufferData(U.PIXEL_PACK_BUFFER,a.byteLength,U.STREAM_READ),U.readPixels(t,n,r,i,at.convert(l),at.convert(u),0),U.bindBuffer(U.PIXEL_PACK_BUFFER,null);let p=B===null?null:G.get(B).__webglFramebuffer;W.bindFramebuffer(U.FRAMEBUFFER,p);let m=U.fenceSync(U.SYNC_GPU_COMMANDS_COMPLETE,0);return U.flush(),await x(U,m,4),U.bindBuffer(U.PIXEL_PACK_BUFFER,f),U.getBufferSubData(U.PIXEL_PACK_BUFFER,0,a),U.bindBuffer(U.PIXEL_PACK_BUFFER,null),U.deleteBuffer(f),U.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;K.setTexture2D(e,0),U.copyTexSubImage2D(U.TEXTURE_2D,n,0,0,o,s,i,a),W.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=at.convert(t.format),_=at.convert(t.type),v;t.isData3DTexture?(K.setTexture3D(t,0),v=U.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(K.setTexture2DArray(t,0),v=U.TEXTURE_2D_ARRAY):(K.setTexture2D(t,0),v=U.TEXTURE_2D),W.activeTexture(U.TEXTURE0),W.pixelStorei(U.UNPACK_FLIP_Y_WEBGL,t.flipY),W.pixelStorei(U.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),W.pixelStorei(U.UNPACK_ALIGNMENT,t.unpackAlignment);let y=W.getParameter(U.UNPACK_ROW_LENGTH),b=W.getParameter(U.UNPACK_IMAGE_HEIGHT),x=W.getParameter(U.UNPACK_SKIP_PIXELS),S=W.getParameter(U.UNPACK_SKIP_ROWS),C=W.getParameter(U.UNPACK_SKIP_IMAGES);W.pixelStorei(U.UNPACK_ROW_LENGTH,h.width),W.pixelStorei(U.UNPACK_IMAGE_HEIGHT,h.height),W.pixelStorei(U.UNPACK_SKIP_PIXELS,l),W.pixelStorei(U.UNPACK_SKIP_ROWS,u),W.pixelStorei(U.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=G.get(e),r=G.get(t),h=G.get(n.__renderTarget),g=G.get(r.__renderTarget);W.bindFramebuffer(U.READ_FRAMEBUFFER,h.__webglFramebuffer),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,G.get(e).__webglTexture,i,d+n),U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,G.get(t).__webglTexture,a,m+n)),U.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,U.DEPTH_BUFFER_BIT,U.NEAREST);W.bindFramebuffer(U.READ_FRAMEBUFFER,null),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||G.has(e)){let n=G.get(e),r=G.get(t);W.bindFramebuffer(U.READ_FRAMEBUFFER,se),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,ce);for(let e=0;e<c;e++)w?U.framebufferTextureLayer(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):U.framebufferTexture2D(U.READ_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,n.__webglTexture,i),T?U.framebufferTextureLayer(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):U.framebufferTexture2D(U.DRAW_FRAMEBUFFER,U.COLOR_ATTACHMENT0,U.TEXTURE_2D,r.__webglTexture,a),i===0?T?U.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):U.copyTexSubImage2D(v,a,f,p,l,u,o,s):U.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,U.COLOR_BUFFER_BIT,U.NEAREST);W.bindFramebuffer(U.READ_FRAMEBUFFER,null),W.bindFramebuffer(U.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?U.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?U.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):U.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?U.texSubImage2D(U.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?U.compressedTexSubImage2D(U.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):U.texSubImage2D(U.TEXTURE_2D,a,f,p,o,s,g,_,h);W.pixelStorei(U.UNPACK_ROW_LENGTH,y),W.pixelStorei(U.UNPACK_IMAGE_HEIGHT,b),W.pixelStorei(U.UNPACK_SKIP_PIXELS,x),W.pixelStorei(U.UNPACK_SKIP_ROWS,S),W.pixelStorei(U.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&U.generateMipmap(v),W.unbindTexture()},this.initRenderTarget=function(e){G.get(e).__webglFramebuffer===void 0&&K.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?K.setTextureCube(e,0):e.isData3DTexture?K.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?K.setTexture2DArray(e,0):K.setTexture2D(e,0),W.unbindTexture()},this.resetState=function(){le=0,ue=0,B=null,W.reset(),ot.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return A}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=qe._getDrawingBufferColorSpace(e),t.unpackColorSpace=qe._getUnpackColorSpace()}},Ci=new Set,wi=0;function Ti(e){return e.center.set(.5,.5),e.rotation=wi,Ci.add(e),e}function Ei(e){let t=e-Math.PI/2;if(!(Math.abs(t-wi)<1e-4)){wi=t;for(let e of Ci)e.rotation=t}}function Di(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new ve;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=Oi(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=Oi(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function Oi(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;if(i===-1&&(i=s.gpuType),i!==s.gpuType)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new V(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}var ki={ground:`#ebe6dc`,farmland:`#e5e0cd`,green:`#cbd7b6`,forest:`#b4c69c`,sand:`#ede0c0`,plaza:`#f5f2eb`,water:`#a9c5d6`,roadFill:`#fbfaf6`,roadCasing:`#998c76`,path:`#f6f2ea`,rail:`#8e877b`},Ai={farmland:`#eef1f2`,green:`#e8eef1`,forest:`#dbe4e6`},ji=[`farmland`,`green`,`forest`,`sand`,`plaza`,`lawn`,`water`],Mi=new Set([`grass`,`meadow`,`grassland`,`flowerbed`,`village_green`]),Ni=e=>e.kind===`green`&&e.cls&&Mi.has(e.cls)?`lawn`:e.kind,Pi={farmland:`green`,green:`green`,lawn:`green`,forest:`green`,sand:`green`,plaza:`roads`,water:`water`},Fi={path:0,service:1,minor:2,tertiary:3,secondary:4,primary:5,motorway:6,rail:7,stream:-1,canal:-1,river:-1},Ii=class{px;canvas;texture;seaLayer=null;painters=[];cut=null;snow=!1;constructor(e){this.px=e,this.canvas=document.createElement(`canvas`),this.canvas.width=e,this.canvas.height=e,this.texture=new Pe(this.canvas),this.texture.colorSpace=me,this.texture.minFilter=v,this.texture.generateMipmaps=!0,this.draw(null,1e3,{roads:!0,water:!0,green:!0})}setSea(e){if(!e){this.seaLayer=null;return}let t=document.createElement(`canvas`);t.width=e.px,t.height=e.px;let n=t.getContext(`2d`),r=n.createImageData(e.px,e.px),[i,a,o]=Li(ki.water);for(let t=0;t<e.data.length;t++)e.data[t]&&(r.data[t*4]=i,r.data[t*4+1]=a,r.data[t*4+2]=o,r.data[t*4+3]=255);n.putImageData(r,0,0),this.seaLayer=t}draw(e,t,n){let r=this.canvas.getContext(`2d`),i=this.px,a=i/t,o=t/2;if(r.save(),r.fillStyle=ki.ground,r.fillRect(0,0,i,i),!e){this.paintData(r,t),r.restore(),this.texture.needsUpdate=!0;return}this.seaLayer&&n.water&&(r.imageSmoothingEnabled=!0,r.imageSmoothingQuality=`high`,r.drawImage(this.seaLayer,0,0,i,i)),r.setTransform(a,0,0,-a,o*a,o*a),r.lineJoin=`round`,r.lineCap=`round`;let s=new Map;for(let t of e.areas){let e=Ni(t),n=s.get(e);n?n.push(t):s.set(e,[t])}for(let e of ji){if(!n[Pi[e]])continue;let t=s.get(e);if(!t)continue;let i=e===`lawn`?`green`:e;r.fillStyle=(this.snow?Ai[i]:void 0)??ki[i],r.beginPath();for(let e of t)for(let t of e.polys){Ri(r,t.outer);for(let e of t.holes)Ri(r,e)}r.fill(`nonzero`)}let c=.8/a;if(n.water){r.strokeStyle=ki.water;for(let t of e.lines)Fi[t.kind]>=0||zi(r,t,Math.max(t.widthM,c))}if(n.roads){let t=e.lines.filter(e=>Fi[e.kind]>=0&&e.kind!==`rail`).sort((e,t)=>Fi[e.kind]-Fi[t.kind]);r.strokeStyle=ki.path;for(let e of t)e.kind===`path`&&zi(r,e,Math.max(e.widthM,c));let n=t.filter(e=>e.kind!==`path`),i=Math.max(4,3/a);r.strokeStyle=ki.roadCasing;for(let e of n)zi(r,e,Math.max(e.widthM,c)+i);r.strokeStyle=ki.roadFill;for(let e of n)zi(r,e,Math.max(e.widthM,c));r.strokeStyle=ki.rail;for(let t of e.lines)t.kind===`rail`&&zi(r,t,Math.max(t.widthM*.6,c))}if(this.cut?.length&&n.water){r.globalCompositeOperation=`destination-out`,r.fillStyle=`#000`,r.beginPath();for(let e of this.cut)for(let t of[e.outer,...e.holes])Ri(r,t);r.fill(`nonzero`),r.globalCompositeOperation=`source-over`}this.paintData(r,t),r.restore(),this.texture.needsUpdate=!0}paintData(e,t){if(!this.painters.length)return;let n=this.px/t,r=t/2;e.save(),e.setTransform(n,0,0,-n,r*n,r*n);for(let n of this.painters)n(e,t);e.restore()}dispose(){this.texture.dispose()}};function Li(e){let t=Number.parseInt(e.slice(1),16);return[t>>16&255,t>>8&255,t&255]}function Ri(e,t){if(!(t.length<3)){e.moveTo(t[0][0],t[0][1]);for(let n=1;n<t.length;n++)e.lineTo(t[n][0],t[n][1]);e.closePath()}}function zi(e,t,n){e.lineWidth=n,e.beginPath(),e.moveTo(t.pts[0][0],t.pts[0][1]);for(let n=1;n<t.pts.length;n++)e.lineTo(t.pts[n][0],t.pts[n][1]);e.stroke()}var Bi=dt(lt(((e,t,n)=>{(function(n,r){typeof e==`object`&&t!==void 0?t.exports=r():typeof define==`function`&&define.amd?define(r):(n=typeof globalThis<`u`?globalThis:n||self,n.polygonClipping=r())})(n,(function(){function e(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o={next:s(0),throw:s(1),return:s(2)};return typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(o){if(r)throw TypeError(`Generator is already executing.`);for(;n;)try{if(r=1,i&&(a=o[0]&2?i.return:o[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,o[1])).done)return a;switch(i=0,a&&(o=[o[0]&2,a.value]),o[0]){case 0:case 1:a=o;break;case 4:return n.label++,{value:o[1],done:!1};case 5:n.label++,i=o[1],o=[0];continue;case 7:o=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(o[0]===6||o[0]===2)){n=0;continue}if(o[0]===3&&(!a||o[1]>a[0]&&o[1]<a[3])){n.label=o[1];break}if(o[0]===6&&n.label<a[1]){n.label=a[1],a=o;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(o);break}a[2]&&n.ops.pop(),n.trys.pop();continue}o=t.call(e,n)}catch(e){o=[6,e],i=0}finally{r=a=0}if(o[0]&5)throw o[1];return{value:o[0]?o[1]:void 0,done:!0}}}var t=function(){function e(e,t){this.next=null,this.key=e,this.data=t,this.left=null,this.right=null}return e}();function n(e,t){return e>t?1:e<t?-1:0}function r(e,n,r){for(var i=new t(null,null),a=i,o=i;;){var s=r(e,n.key);if(s<0){if(n.left===null)break;if(r(e,n.left.key)<0){var c=n.left;if(n.left=c.right,c.right=n,n=c,n.left===null)break}o.left=n,o=n,n=n.left}else if(s>0){if(n.right===null)break;if(r(e,n.right.key)>0){var c=n.right;if(n.right=c.left,c.left=n,n=c,n.right===null)break}a.right=n,a=n,n=n.right}else break}return a.right=n.left,o.left=n.right,n.left=i.right,n.right=i.left,n}function i(e,n,i,a){var o=new t(e,n);if(i===null)return o.left=o.right=null,o;i=r(e,i,a);var s=a(e,i.key);return s<0?(o.left=i.left,o.right=i,i.left=null):s>=0&&(o.right=i.right,o.left=i,i.right=null),o}function a(e,t,n){var i=null,a=null;if(t){t=r(e,t,n);var o=n(t.key,e);o===0?(i=t.left,a=t.right):o<0?(a=t.right,t.right=null,i=t):(i=t.left,t.left=null,a=t)}return{left:i,right:a}}function o(e,t,n){return t===null?e:(e===null||(t=r(e.key,t,n),t.left=e),t)}function s(e,t,n,r,i){if(e){r(``+t+(n?`└── `:`├── `)+i(e)+`
`);var a=t+(n?`    `:`│   `);e.left&&s(e.left,a,!1,r,i),e.right&&s(e.right,a,!0,r,i)}}var c=function(){function c(e){e===void 0&&(e=n),this._root=null,this._size=0,this._comparator=e}return c.prototype.insert=function(e,t){return this._size++,this._root=i(e,t,this._root,this._comparator)},c.prototype.add=function(e,n){var i=new t(e,n);this._root===null&&(i.left=i.right=null,this._size++,this._root=i);var a=this._comparator,o=r(e,this._root,a),s=a(e,o.key);return s===0?this._root=o:(s<0?(i.left=o.left,i.right=o,o.left=null):s>0&&(i.right=o.right,i.left=o,o.right=null),this._size++,this._root=i),this._root},c.prototype.remove=function(e){this._root=this._remove(e,this._root,this._comparator)},c.prototype._remove=function(e,t,n){var i;return t===null?null:(t=r(e,t,n),n(e,t.key)===0?(t.left===null?i=t.right:(i=r(e,t.left,n),i.right=t.right),this._size--,i):t)},c.prototype.pop=function(){var e=this._root;if(e){for(;e.left;)e=e.left;return this._root=r(e.key,this._root,this._comparator),this._root=this._remove(e.key,this._root,this._comparator),{key:e.key,data:e.data}}return null},c.prototype.findStatic=function(e){for(var t=this._root,n=this._comparator;t;){var r=n(e,t.key);if(r===0)return t;t=r<0?t.left:t.right}return null},c.prototype.find=function(e){return this._root&&(this._root=r(e,this._root,this._comparator),this._comparator(e,this._root.key)!==0)?null:this._root},c.prototype.contains=function(e){for(var t=this._root,n=this._comparator;t;){var r=n(e,t.key);if(r===0)return!0;t=r<0?t.left:t.right}return!1},c.prototype.forEach=function(e,t){for(var n=this._root,r=[],i=!1;!i;)n===null?r.length===0?i=!0:(n=r.pop(),e.call(t,n),n=n.right):(r.push(n),n=n.left);return this},c.prototype.range=function(e,t,n,r){for(var i=[],a=this._comparator,o=this._root,s;i.length!==0||o;)if(o)i.push(o),o=o.left;else{if(o=i.pop(),s=a(o.key,t),s>0)break;if(a(o.key,e)>=0&&n.call(r,o))return this;o=o.right}return this},c.prototype.keys=function(){var e=[];return this.forEach(function(t){var n=t.key;return e.push(n)}),e},c.prototype.values=function(){var e=[];return this.forEach(function(t){var n=t.data;return e.push(n)}),e},c.prototype.min=function(){return this._root?this.minNode(this._root).key:null},c.prototype.max=function(){return this._root?this.maxNode(this._root).key:null},c.prototype.minNode=function(e){if(e===void 0&&(e=this._root),e)for(;e.left;)e=e.left;return e},c.prototype.maxNode=function(e){if(e===void 0&&(e=this._root),e)for(;e.right;)e=e.right;return e},c.prototype.at=function(e){for(var t=this._root,n=!1,r=0,i=[];!n;)if(t)i.push(t),t=t.left;else if(i.length>0){if(t=i.pop(),r===e)return t;r++,t=t.right}else n=!0;return null},c.prototype.next=function(e){var t=this._root,n=null;if(e.right){for(n=e.right;n.left;)n=n.left;return n}for(var r=this._comparator;t;){var i=r(e.key,t.key);if(i===0)break;i<0?(n=t,t=t.left):t=t.right}return n},c.prototype.prev=function(e){var t=this._root,n=null;if(e.left!==null){for(n=e.left;n.right;)n=n.right;return n}for(var r=this._comparator;t;){var i=r(e.key,t.key);if(i===0)break;i<0?t=t.left:(n=t,t=t.right)}return n},c.prototype.clear=function(){return this._root=null,this._size=0,this},c.prototype.toList=function(){return d(this._root)},c.prototype.load=function(e,t,n){t===void 0&&(t=[]),n===void 0&&(n=!1);var r=e.length,i=this._comparator;if(n&&m(e,t,0,r-1,i),this._root===null)this._root=l(e,t,0,r),this._size=r;else{var a=p(this.toList(),u(e,t),i);r=this._size+r,this._root=f({head:a},0,r)}return this},c.prototype.isEmpty=function(){return this._root===null},Object.defineProperty(c.prototype,"size",{get:function(){return this._size},enumerable:!0,configurable:!0}),Object.defineProperty(c.prototype,"root",{get:function(){return this._root},enumerable:!0,configurable:!0}),c.prototype.toString=function(e){e===void 0&&(e=function(e){return String(e.key)});var t=[];return s(this._root,``,!0,function(e){return t.push(e)},e),t.join(``)},c.prototype.update=function(e,t,n){var r=this._comparator,s=a(e,this._root,r),c=s.left,l=s.right;r(e,t)<0?l=i(t,n,l,r):c=i(t,n,c,r),this._root=o(c,l,r)},c.prototype.split=function(e){return a(e,this._root,this._comparator)},c.prototype[Symbol.iterator]=function(){var t,n,r;return e(this,function(e){switch(e.label){case 0:t=this._root,n=[],r=!1,e.label=1;case 1:return r?[3,6]:t===null?[3,2]:(n.push(t),t=t.left,[3,5]);case 2:return n.length===0?[3,4]:(t=n.pop(),[4,t]);case 3:return e.sent(),t=t.right,[3,5];case 4:r=!0,e.label=5;case 5:return[3,1];case 6:return[2]}})},c}();function l(e,n,r,i){var a=i-r;if(a>0){var o=r+Math.floor(a/2),s=e[o],c=n[o],u=new t(s,c);return u.left=l(e,n,r,o),u.right=l(e,n,o+1,i),u}return null}function u(e,n){for(var r=new t(null,null),i=r,a=0;a<e.length;a++)i=i.next=new t(e[a],n[a]);return i.next=null,r.next}function d(e){for(var n=e,r=[],i=!1,a=new t(null,null),o=a;!i;)n?(r.push(n),n=n.left):r.length>0?(n=o=o.next=r.pop(),n=n.right):i=!0;return o.next=null,a.next}function f(e,t,n){var r=n-t;if(r>0){var i=t+Math.floor(r/2),a=f(e,t,i),o=e.head;return o.left=a,e.head=e.head.next,o.right=f(e,i+1,n),o}return null}function p(e,n,r){for(var i=new t(null,null),a=i,o=e,s=n;o!==null&&s!==null;)r(o.key,s.key)<0?(a.next=o,o=o.next):(a.next=s,s=s.next),a=a.next;return o===null?s!==null&&(a.next=s):a.next=o,i.next}function m(e,t,n,r,i){if(!(n>=r)){for(var a=e[n+r>>1],o=n-1,s=r+1;;){do o++;while(i(e[o],a)<0);do s--;while(i(e[s],a)>0);if(o>=s)break;var c=e[o];e[o]=e[s],e[s]=c,c=t[o],t[o]=t[s],t[s]=c}m(e,t,n,s,i),m(e,t,s+1,r,i)}}let h=(e,t)=>e.ll.x<=t.x&&t.x<=e.ur.x&&e.ll.y<=t.y&&t.y<=e.ur.y,g=(e,t)=>{if(t.ur.x<e.ll.x||e.ur.x<t.ll.x||t.ur.y<e.ll.y||e.ur.y<t.ll.y)return null;let n=e.ll.x<t.ll.x?t.ll.x:e.ll.x,r=e.ur.x<t.ur.x?e.ur.x:t.ur.x,i=e.ll.y<t.ll.y?t.ll.y:e.ll.y,a=e.ur.y<t.ur.y?e.ur.y:t.ur.y;return{ll:{x:n,y:i},ur:{x:r,y:a}}},_=2**-52;_===void 0&&(_=2**-52);let v=_*_,y=(e,t)=>{if(-_<e&&e<_&&-_<t&&t<_)return 0;let n=e-t;return n*n<v*e*t?0:e<t?-1:1};class b{constructor(){this.reset()}reset(){this.xRounder=new x,this.yRounder=new x}round(e,t){return{x:this.xRounder.round(e),y:this.yRounder.round(t)}}}class x{constructor(){this.tree=new c,this.round(0)}round(e){let t=this.tree.add(e),n=this.tree.prev(t);if(n!==null&&y(t.key,n.key)===0)return this.tree.remove(e),n.key;let r=this.tree.next(t);return r!==null&&y(t.key,r.key)===0?(this.tree.remove(e),r.key):e}}let S=new b,C=134217729;function w(e,t,n,r,i){let a,o,s,c,l=t[0],u=r[0],d=0,f=0;u>l==u>-l?(a=l,l=t[++d]):(a=u,u=r[++f]);let p=0;if(d<e&&f<n)for(u>l==u>-l?(o=l+a,s=a-(o-l),l=t[++d]):(o=u+a,s=a-(o-u),u=r[++f]),a=o,s!==0&&(i[p++]=s);d<e&&f<n;)u>l==u>-l?(o=a+l,c=o-a,s=a-(o-c)+(l-c),l=t[++d]):(o=a+u,c=o-a,s=a-(o-c)+(u-c),u=r[++f]),a=o,s!==0&&(i[p++]=s);for(;d<e;)o=a+l,c=o-a,s=a-(o-c)+(l-c),l=t[++d],a=o,s!==0&&(i[p++]=s);for(;f<n;)o=a+u,c=o-a,s=a-(o-c)+(u-c),u=r[++f],a=o,s!==0&&(i[p++]=s);return(a!==0||p===0)&&(i[p++]=a),p}function T(e,t){let n=t[0];for(let r=1;r<e;r++)n+=t[r];return n}function E(e){return new Float64Array(e)}let D=E(4),O=E(8),k=E(12),A=E(16),ee=E(4);function j(e,t,n,r,i,a,o){let s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,E,j,te=e-i,ne=n-i,M=t-a,N=r-a;b=te*N,f=C*te,p=f-(f-te),m=te-p,f=C*N,h=f-(f-N),g=N-h,x=m*g-(b-p*h-m*h-p*g),S=M*ne,f=C*M,p=f-(f-M),m=M-p,f=C*ne,h=f-(f-ne),g=ne-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,D[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,D[1]=y-(_+d)+(d-S),j=v+_,d=j-v,D[2]=v-(j-d)+(_-d),D[3]=j;let P=T(4,D),F=22204460492503146e-32*o;if(P>=F||-P>=F||(d=e-te,s=e-(te+d)+(d-i),d=n-ne,l=n-(ne+d)+(d-i),d=t-M,c=t-(M+d)+(d-a),d=r-N,u=r-(N+d)+(d-a),s===0&&c===0&&l===0&&u===0)||(F=11093356479670487e-47*o+33306690738754706e-32*Math.abs(P),P+=te*u+N*s-(M*l+ne*c),P>=F||-P>=F))return P;b=s*N,f=C*s,p=f-(f-s),m=s-p,f=C*N,h=f-(f-N),g=N-h,x=m*g-(b-p*h-m*h-p*g),S=c*ne,f=C*c,p=f-(f-c),m=c-p,f=C*ne,h=f-(f-ne),g=ne-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,ee[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,ee[1]=y-(_+d)+(d-S),j=v+_,d=j-v,ee[2]=v-(j-d)+(_-d),ee[3]=j;let re=w(4,D,4,ee,O);b=te*u,f=C*te,p=f-(f-te),m=te-p,f=C*u,h=f-(f-u),g=u-h,x=m*g-(b-p*h-m*h-p*g),S=M*l,f=C*M,p=f-(f-M),m=M-p,f=C*l,h=f-(f-l),g=l-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,ee[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,ee[1]=y-(_+d)+(d-S),j=v+_,d=j-v,ee[2]=v-(j-d)+(_-d),ee[3]=j;let I=w(re,O,4,ee,k);b=s*u,f=C*s,p=f-(f-s),m=s-p,f=C*u,h=f-(f-u),g=u-h,x=m*g-(b-p*h-m*h-p*g),S=c*l,f=C*c,p=f-(f-c),m=c-p,f=C*l,h=f-(f-l),g=l-h,E=m*g-(S-p*h-m*h-p*g),_=x-E,d=x-_,ee[0]=x-(_+d)+(d-E),v=b+_,d=v-b,y=b-(v-d)+(_-d),_=y-S,d=y-_,ee[1]=y-(_+d)+(d-S),j=v+_,d=j-v,ee[2]=v-(j-d)+(_-d),ee[3]=j;let L=w(I,k,4,ee,A);return A[L-1]}function te(e,t,n,r,i,a){let o=(t-a)*(n-i),s=(e-i)*(r-a),c=o-s,l=Math.abs(o+s);return Math.abs(c)>=33306690738754716e-32*l?c:-j(e,t,n,r,i,a,l)}let ne=(e,t)=>e.x*t.y-e.y*t.x,M=(e,t)=>e.x*t.x+e.y*t.y,N=(e,t,n)=>{let r=te(e.x,e.y,t.x,t.y,n.x,n.y);return r>0?-1:+(r<0)},P=e=>Math.sqrt(M(e,e)),F=(e,t,n)=>{let r={x:t.x-e.x,y:t.y-e.y},i={x:n.x-e.x,y:n.y-e.y};return ne(i,r)/P(i)/P(r)},re=(e,t,n)=>{let r={x:t.x-e.x,y:t.y-e.y},i={x:n.x-e.x,y:n.y-e.y};return M(i,r)/P(i)/P(r)},I=(e,t,n)=>t.y===0?null:{x:e.x+t.x/t.y*(n-e.y),y:n},L=(e,t,n)=>t.x===0?null:{x:n,y:e.y+t.y/t.x*(n-e.x)},ie=(e,t,n,r)=>{if(t.x===0)return L(n,r,e.x);if(r.x===0)return L(e,t,n.x);if(t.y===0)return I(n,r,e.y);if(r.y===0)return I(e,t,n.y);let i=ne(t,r);if(i==0)return null;let a={x:n.x-e.x,y:n.y-e.y},o=ne(a,t)/i,s=ne(a,r)/i,c=e.x+s*t.x,l=n.x+o*r.x,u=e.y+s*t.y,d=n.y+o*r.y;return{x:(c+l)/2,y:(u+d)/2}};class R{static compare(e,t){let n=R.comparePoints(e.point,t.point);return n===0?(e.point!==t.point&&e.link(t),e.isLeft===t.isLeft?oe.compare(e.segment,t.segment):e.isLeft?1:-1):n}static comparePoints(e,t){return e.x<t.x?-1:e.x>t.x?1:e.y<t.y?-1:+(e.y>t.y)}constructor(e,t){e.events===void 0?e.events=[this]:e.events.push(this),this.point=e,this.isLeft=t}link(e){if(e.point===this.point)throw Error(`Tried to link already linked events`);let t=e.point.events;for(let e=0,n=t.length;e<n;e++){let n=t[e];this.point.events.push(n),n.point=this.point}this.checkForConsuming()}checkForConsuming(){let e=this.point.events.length;for(let t=0;t<e;t++){let n=this.point.events[t];if(n.segment.consumedBy===void 0)for(let r=t+1;r<e;r++){let e=this.point.events[r];e.consumedBy===void 0&&n.otherSE.point.events===e.otherSE.point.events&&n.segment.consume(e.segment)}}}getAvailableLinkedEvents(){let e=[];for(let t=0,n=this.point.events.length;t<n;t++){let n=this.point.events[t];n!==this&&!n.segment.ringOut&&n.segment.isInResult()&&e.push(n)}return e}getLeftmostComparator(e){let t=new Map,n=n=>{let r=n.otherSE;t.set(n,{sine:F(this.point,e.point,r.point),cosine:re(this.point,e.point,r.point)})};return(e,r)=>{t.has(e)||n(e),t.has(r)||n(r);let{sine:i,cosine:a}=t.get(e),{sine:o,cosine:s}=t.get(r);return i>=0&&o>=0?a<s?1:a>s?-1:0:i<0&&o<0?a<s?-1:+(a>s):o<i?-1:+(o>i)}}}let ae=0;class oe{static compare(e,t){let n=e.leftSE.point.x,r=t.leftSE.point.x,i=e.rightSE.point.x,a=t.rightSE.point.x;if(a<n)return 1;if(i<r)return-1;let o=e.leftSE.point.y,s=t.leftSE.point.y,c=e.rightSE.point.y,l=t.rightSE.point.y;if(n<r){if(s<o&&s<c)return 1;if(s>o&&s>c)return-1;let n=e.comparePoint(t.leftSE.point);if(n<0)return 1;if(n>0)return-1;let r=t.comparePoint(e.rightSE.point);return r===0?-1:r}if(n>r){if(o<s&&o<l)return-1;if(o>s&&o>l)return 1;let n=t.comparePoint(e.leftSE.point);if(n!==0)return n;let r=e.comparePoint(t.rightSE.point);return r<0?1:r>0?-1:1}if(o<s)return-1;if(o>s)return 1;if(i<a){let n=t.comparePoint(e.rightSE.point);if(n!==0)return n}if(i>a){let n=e.comparePoint(t.rightSE.point);if(n<0)return 1;if(n>0)return-1}if(i!==a){let e=c-o,t=i-n,u=l-s,d=a-r;if(e>t&&u<d)return 1;if(e<t&&u>d)return-1}return i>a?1:i<a||c<l?-1:c>l?1:e.id<t.id?-1:+(e.id>t.id)}constructor(e,t,n,r){this.id=++ae,this.leftSE=e,e.segment=this,e.otherSE=t,this.rightSE=t,t.segment=this,t.otherSE=e,this.rings=n,this.windings=r}static fromRing(e,t,n){let r,i,a,o=R.comparePoints(e,t);if(o<0)r=e,i=t,a=1;else if(o>0)r=t,i=e,a=-1;else throw Error(`Tried to create degenerate segment at [${e.x}, ${e.y}]`);let s=new R(r,!0),c=new R(i,!1);return new oe(s,c,[n],[a])}replaceRightSE(e){this.rightSE=e,this.rightSE.segment=this,this.rightSE.otherSE=this.leftSE,this.leftSE.otherSE=this.rightSE}bbox(){let e=this.leftSE.point.y,t=this.rightSE.point.y;return{ll:{x:this.leftSE.point.x,y:e<t?e:t},ur:{x:this.rightSE.point.x,y:e>t?e:t}}}vector(){return{x:this.rightSE.point.x-this.leftSE.point.x,y:this.rightSE.point.y-this.leftSE.point.y}}isAnEndpoint(e){return e.x===this.leftSE.point.x&&e.y===this.leftSE.point.y||e.x===this.rightSE.point.x&&e.y===this.rightSE.point.y}comparePoint(e){if(this.isAnEndpoint(e))return 0;let t=this.leftSE.point,n=this.rightSE.point,r=this.vector();if(t.x===n.x)return e.x===t.x?0:e.x<t.x?1:-1;let i=(e.y-t.y)/r.y,a=t.x+i*r.x;if(e.x===a)return 0;let o=(e.x-t.x)/r.x,s=t.y+o*r.y;return e.y===s?0:e.y<s?-1:1}getIntersection(e){let t=this.bbox(),n=e.bbox(),r=g(t,n);if(r===null)return null;let i=this.leftSE.point,a=this.rightSE.point,o=e.leftSE.point,s=e.rightSE.point,c=h(t,o)&&this.comparePoint(o)===0,l=h(n,i)&&e.comparePoint(i)===0,u=h(t,s)&&this.comparePoint(s)===0,d=h(n,a)&&e.comparePoint(a)===0;if(l&&c)return d&&!u?a:!d&&u?s:null;if(l)return u&&i.x===s.x&&i.y===s.y?null:i;if(c)return d&&a.x===o.x&&a.y===o.y?null:o;if(d&&u)return null;if(d)return a;if(u)return s;let f=ie(i,this.vector(),o,e.vector());return f===null||!h(r,f)?null:S.round(f.x,f.y)}split(e){let t=[],n=e.events!==void 0,r=new R(e,!0),i=new R(e,!1),a=this.rightSE;this.replaceRightSE(i),t.push(i),t.push(r);let o=new oe(r,a,this.rings.slice(),this.windings.slice());return R.comparePoints(o.leftSE.point,o.rightSE.point)>0&&o.swapEvents(),R.comparePoints(this.leftSE.point,this.rightSE.point)>0&&this.swapEvents(),n&&(r.checkForConsuming(),i.checkForConsuming()),t}swapEvents(){let e=this.rightSE;this.rightSE=this.leftSE,this.leftSE=e,this.leftSE.isLeft=!0,this.rightSE.isLeft=!1;for(let e=0,t=this.windings.length;e<t;e++)this.windings[e]*=-1}consume(e){let t=this,n=e;for(;t.consumedBy;)t=t.consumedBy;for(;n.consumedBy;)n=n.consumedBy;let r=oe.compare(t,n);if(r!==0){if(r>0){let e=t;t=n,n=e}if(t.prev===n){let e=t;t=n,n=e}for(let e=0,r=n.rings.length;e<r;e++){let r=n.rings[e],i=n.windings[e],a=t.rings.indexOf(r);a===-1?(t.rings.push(r),t.windings.push(i)):t.windings[a]+=i}n.rings=null,n.windings=null,n.consumedBy=t,n.leftSE.consumedBy=t.leftSE,n.rightSE.consumedBy=t.rightSE}}prevInResult(){return this._prevInResult===void 0&&(this._prevInResult=this.prev?this.prev.isInResult()?this.prev:this.prev.prevInResult():null),this._prevInResult}beforeState(){if(this._beforeState!==void 0)return this._beforeState;if(!this.prev)this._beforeState={rings:[],windings:[],multiPolys:[]};else{let e=this.prev.consumedBy||this.prev;this._beforeState=e.afterState()}return this._beforeState}afterState(){if(this._afterState!==void 0)return this._afterState;let e=this.beforeState();this._afterState={rings:e.rings.slice(0),windings:e.windings.slice(0),multiPolys:[]};let t=this._afterState.rings,n=this._afterState.windings,r=this._afterState.multiPolys;for(let e=0,r=this.rings.length;e<r;e++){let r=this.rings[e],i=this.windings[e],a=t.indexOf(r);a===-1?(t.push(r),n.push(i)):n[a]+=i}let i=[],a=[];for(let e=0,r=t.length;e<r;e++){if(n[e]===0)continue;let r=t[e],o=r.poly;if(a.indexOf(o)===-1){if(r.isExterior)i.push(o);else{a.indexOf(o)===-1&&a.push(o);let e=i.indexOf(r.poly);e!==-1&&i.splice(e,1)}}}for(let e=0,t=i.length;e<t;e++){let t=i[e].multiPoly;r.indexOf(t)===-1&&r.push(t)}return this._afterState}isInResult(){if(this.consumedBy)return!1;if(this._isInResult!==void 0)return this._isInResult;let e=this.beforeState().multiPolys,t=this.afterState().multiPolys;switch(me.type){case`union`:{let n=e.length===0,r=t.length===0;this._isInResult=n!==r;break}case`intersection`:{let n,r;e.length<t.length?(n=e.length,r=t.length):(n=t.length,r=e.length),this._isInResult=r===me.numMultiPolys&&n<r;break}case`xor`:{let n=Math.abs(e.length-t.length);this._isInResult=n%2==1;break}case`difference`:{let n=e=>e.length===1&&e[0].isSubject;this._isInResult=n(e)!==n(t);break}default:throw Error(`Unrecognized operation type found ${me.type}`)}return this._isInResult}}class se{constructor(e,t,n){if(!Array.isArray(e)||e.length===0||(this.poly=t,this.isExterior=n,this.segments=[],typeof e[0][0]!=`number`||typeof e[0][1]!=`number`))throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);let r=S.round(e[0][0],e[0][1]);this.bbox={ll:{x:r.x,y:r.y},ur:{x:r.x,y:r.y}};let i=r;for(let t=1,n=e.length;t<n;t++){if(typeof e[t][0]!=`number`||typeof e[t][1]!=`number`)throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);let n=S.round(e[t][0],e[t][1]);(n.x!==i.x||n.y!==i.y)&&(this.segments.push(oe.fromRing(i,n,this)),n.x<this.bbox.ll.x&&(this.bbox.ll.x=n.x),n.y<this.bbox.ll.y&&(this.bbox.ll.y=n.y),n.x>this.bbox.ur.x&&(this.bbox.ur.x=n.x),n.y>this.bbox.ur.y&&(this.bbox.ur.y=n.y),i=n)}(r.x!==i.x||r.y!==i.y)&&this.segments.push(oe.fromRing(i,r,this))}getSweepEvents(){let e=[];for(let t=0,n=this.segments.length;t<n;t++){let n=this.segments[t];e.push(n.leftSE),e.push(n.rightSE)}return e}}class ce{constructor(e,t){if(!Array.isArray(e))throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);this.exteriorRing=new se(e[0],this,!0),this.bbox={ll:{x:this.exteriorRing.bbox.ll.x,y:this.exteriorRing.bbox.ll.y},ur:{x:this.exteriorRing.bbox.ur.x,y:this.exteriorRing.bbox.ur.y}},this.interiorRings=[];for(let t=1,n=e.length;t<n;t++){let n=new se(e[t],this,!1);n.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=n.bbox.ll.x),n.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=n.bbox.ll.y),n.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=n.bbox.ur.x),n.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=n.bbox.ur.y),this.interiorRings.push(n)}this.multiPoly=t}getSweepEvents(){let e=this.exteriorRing.getSweepEvents();for(let t=0,n=this.interiorRings.length;t<n;t++){let n=this.interiorRings[t].getSweepEvents();for(let t=0,r=n.length;t<r;t++)e.push(n[t])}return e}}class z{constructor(e,t){if(!Array.isArray(e))throw Error(`Input geometry is not a valid Polygon or MultiPolygon`);try{typeof e[0][0][0]==`number`&&(e=[e])}catch{}this.polys=[],this.bbox={ll:{x:1/0,y:1/0},ur:{x:-1/0,y:-1/0}};for(let t=0,n=e.length;t<n;t++){let n=new ce(e[t],this);n.bbox.ll.x<this.bbox.ll.x&&(this.bbox.ll.x=n.bbox.ll.x),n.bbox.ll.y<this.bbox.ll.y&&(this.bbox.ll.y=n.bbox.ll.y),n.bbox.ur.x>this.bbox.ur.x&&(this.bbox.ur.x=n.bbox.ur.x),n.bbox.ur.y>this.bbox.ur.y&&(this.bbox.ur.y=n.bbox.ur.y),this.polys.push(n)}this.isSubject=t}getSweepEvents(){let e=[];for(let t=0,n=this.polys.length;t<n;t++){let n=this.polys[t].getSweepEvents();for(let t=0,r=n.length;t<r;t++)e.push(n[t])}return e}}class le{static factory(e){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];if(!r.isInResult()||r.ringOut)continue;let i=null,a=r.leftSE,o=r.rightSE,s=[a],c=a.point,l=[];for(;i=a,a=o,s.push(a),a.point!==c;)for(;;){let e=a.getAvailableLinkedEvents();if(e.length===0){let e=s[0].point,t=s[s.length-1].point;throw Error(`Unable to complete output ring starting at [${e.x}, ${e.y}]. Last matching segment found ends at [${t.x}, ${t.y}].`)}if(e.length===1){o=e[0].otherSE;break}let n=null;for(let e=0,t=l.length;e<t;e++)if(l[e].point===a.point){n=e;break}if(n!==null){let e=l.splice(n)[0],r=s.splice(e.index);r.unshift(r[0].otherSE),t.push(new le(r.reverse()));continue}l.push({index:s.length,point:a.point});let r=a.getLeftmostComparator(i);o=e.sort(r)[0].otherSE;break}t.push(new le(s))}return t}constructor(e){this.events=e;for(let t=0,n=e.length;t<n;t++)e[t].segment.ringOut=this;this.poly=null}getGeom(){let e=this.events[0].point,t=[e];for(let n=1,r=this.events.length-1;n<r;n++){let r=this.events[n].point,i=this.events[n+1].point;N(r,e,i)!==0&&(t.push(r),e=r)}if(t.length===1)return null;let n=t[0],r=t[1];N(n,e,r)===0&&t.shift(),t.push(t[0]);let i=this.isExteriorRing()?1:-1,a=this.isExteriorRing()?0:t.length-1,o=this.isExteriorRing()?t.length:-1,s=[];for(let e=a;e!=o;e+=i)s.push([t[e].x,t[e].y]);return s}isExteriorRing(){if(this._isExteriorRing===void 0){let e=this.enclosingRing();this._isExteriorRing=!e||!e.isExteriorRing()}return this._isExteriorRing}enclosingRing(){return this._enclosingRing===void 0&&(this._enclosingRing=this._calcEnclosingRing()),this._enclosingRing}_calcEnclosingRing(){let e=this.events[0];for(let t=1,n=this.events.length;t<n;t++){let n=this.events[t];R.compare(e,n)>0&&(e=n)}let t=e.segment.prevInResult(),n=t?t.prevInResult():null;for(;;){if(!t)return null;if(!n)return t.ringOut;if(n.ringOut!==t.ringOut)return n.ringOut.enclosingRing()===t.ringOut?t.ringOut.enclosingRing():t.ringOut;t=n.prevInResult(),n=t?t.prevInResult():null}}}class ue{constructor(e){this.exteriorRing=e,e.poly=this,this.interiorRings=[]}addInterior(e){this.interiorRings.push(e),e.poly=this}getGeom(){let e=[this.exteriorRing.getGeom()];if(e[0]===null)return null;for(let t=0,n=this.interiorRings.length;t<n;t++){let n=this.interiorRings[t].getGeom();n!==null&&e.push(n)}return e}}class B{constructor(e){this.rings=e,this.polys=this._composePolys(e)}getGeom(){let e=[];for(let t=0,n=this.polys.length;t<n;t++){let n=this.polys[t].getGeom();n!==null&&e.push(n)}return e}_composePolys(e){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];if(!r.poly){if(r.isExteriorRing())t.push(new ue(r));else{let e=r.enclosingRing();e.poly||t.push(new ue(e)),e.poly.addInterior(r)}}}return t}}class de{constructor(e){let t=arguments.length>1&&arguments[1]!==void 0?arguments[1]:oe.compare;this.queue=e,this.tree=new c(t),this.segments=[]}process(e){let t=e.segment,n=[];if(e.consumedBy)return e.isLeft?this.queue.remove(e.otherSE):this.tree.remove(t),n;let r=e.isLeft?this.tree.add(t):this.tree.find(t);if(!r)throw Error(`Unable to find segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] in SweepLine tree.`);let i=r,a=r,o,s;for(;o===void 0;)i=this.tree.prev(i),i===null?o=null:i.key.consumedBy===void 0&&(o=i.key);for(;s===void 0;)a=this.tree.next(a),a===null?s=null:a.key.consumedBy===void 0&&(s=a.key);if(e.isLeft){let r=null;if(o){let e=o.getIntersection(t);if(e!==null&&(t.isAnEndpoint(e)||(r=e),!o.isAnEndpoint(e))){let t=this._splitSafely(o,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}}let i=null;if(s){let e=s.getIntersection(t);if(e!==null&&(t.isAnEndpoint(e)||(i=e),!s.isAnEndpoint(e))){let t=this._splitSafely(s,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}}if(r!==null||i!==null){let e=null;e=r===null?i:i===null||R.comparePoints(r,i)<=0?r:i,this.queue.remove(t.rightSE),n.push(t.rightSE);let a=t.split(e);for(let e=0,t=a.length;e<t;e++)n.push(a[e])}n.length>0?(this.tree.remove(t),n.push(e)):(this.segments.push(t),t.prev=o)}else{if(o&&s){let e=o.getIntersection(s);if(e!==null){if(!o.isAnEndpoint(e)){let t=this._splitSafely(o,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}if(!s.isAnEndpoint(e)){let t=this._splitSafely(s,e);for(let e=0,r=t.length;e<r;e++)n.push(t[e])}}}this.tree.remove(t)}return n}_splitSafely(e,t){this.tree.remove(e);let n=e.rightSE;this.queue.remove(n);let r=e.split(t);return r.push(n),e.consumedBy===void 0&&this.tree.add(e),r}}let fe=typeof process<`u`&&{}.POLYGON_CLIPPING_MAX_QUEUE_SIZE||1e6,pe=typeof process<`u`&&{}.POLYGON_CLIPPING_MAX_SWEEPLINE_SEGMENTS||1e6;class V{run(e,t,n){me.type=e,S.reset();let r=[new z(t,!0)];for(let e=0,t=n.length;e<t;e++)r.push(new z(n[e],!1));if(me.numMultiPolys=r.length,me.type===`difference`){let e=r[0],t=1;for(;t<r.length;)g(r[t].bbox,e.bbox)===null?r.splice(t,1):t++}if(me.type===`intersection`)for(let e=0,t=r.length;e<t;e++){let t=r[e];for(let n=e+1,i=r.length;n<i;n++)if(g(t.bbox,r[n].bbox)===null)return[]}let i=new c(R.compare);for(let e=0,t=r.length;e<t;e++){let t=r[e].getSweepEvents();for(let e=0,n=t.length;e<n;e++)if(i.insert(t[e]),i.size>fe)throw Error(`Infinite loop when putting segment endpoints in a priority queue (queue size too big).`)}let a=new de(i),o=i.size,s=i.pop();for(;s;){let e=s.key;if(i.size===o){let t=e.segment;throw Error(`Unable to pop() ${e.isLeft?`left`:`right`} SweepEvent [${e.point.x}, ${e.point.y}] from segment #${t.id} [${t.leftSE.point.x}, ${t.leftSE.point.y}] -> [${t.rightSE.point.x}, ${t.rightSE.point.y}] from queue.`)}if(i.size>fe)throw Error(`Infinite loop when passing sweep line over endpoints (queue size too big).`);if(a.segments.length>pe)throw Error(`Infinite loop when passing sweep line over endpoints (too many sweep line segments).`);let t=a.process(e);for(let e=0,n=t.length;e<n;e++){let n=t[e];n.consumedBy===void 0&&i.insert(n)}o=i.size,s=i.pop()}S.reset();let l=le.factory(a.segments);return new B(l).getGeom()}}let me=new V;return{union:function(e){var t=[...arguments].slice(1);return me.run(`union`,e,t)},intersection:function(e){var t=[...arguments].slice(1);return me.run(`intersection`,e,t)},xor:function(e){var t=[...arguments].slice(1);return me.run(`xor`,e,t)},difference:function(e){var t=[...arguments].slice(1);return me.run(`difference`,e,t)}}}))}))(),1);function Vi(e){let t=0;for(let n=0,r=e.length,i=r-1;n<r;i=n++)t+=e[i][0]*e[n][1]-e[n][0]*e[i][1];return t/2}function Hi(e,t){return Vi(e)>0===t?e:e.slice().reverse()}function Ui(e){let t=[];for(let n of e){let e=t[t.length-1];e&&e[0]===n[0]&&e[1]===n[1]||t.push(n)}if(t.length>1){let e=t[0],n=t[t.length-1];e[0]===n[0]&&e[1]===n[1]&&t.pop()}return t}function Wi(e,t,n,r,i){let a=e,o=[[e=>e[0]>=t,(e,n)=>Gi(e,n,t)],[e=>e[0]<=r,(e,t)=>Gi(e,t,r)],[e=>e[1]>=n,(e,t)=>Ki(e,t,n)],[e=>e[1]<=i,(e,t)=>Ki(e,t,i)]];for(let[e,t]of o){if(a.length===0)break;let n=a;a=[];let r=n[n.length-1],i=e(r);for(let o of n){let n=e(o);n?(i||a.push(t(r,o)),a.push(o)):i&&a.push(t(r,o)),r=o,i=n}}return Ui(a)}function Gi(e,t,n){let r=(n-e[0])/(t[0]-e[0]);return[n,e[1]+r*(t[1]-e[1])]}function Ki(e,t,n){let r=(n-e[1])/(t[1]-e[1]);return[e[0]+r*(t[0]-e[0]),n]}function qi(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let[a,o]of e)a<t&&(t=a),o<n&&(n=o),a>r&&(r=a),o>i&&(i=o);return[t,n,r,i]}function Ji(e,t){let[n,r]=e,i=!1;for(let e=0,a=t.length,o=a-1;e<a;o=e++){let[a,s]=t[e],[c,l]=t[o];s>r!=l>r&&n<(c-a)*(r-s)/(l-s)+a&&(i=!i)}return i}function Yi(e){let t=0,n=0,r=0;for(let i=0,a=e.length,o=a-1;i<a;o=i++){let a=e[o][0]*e[i][1]-e[i][0]*e[o][1];t+=a,n+=(e[o][0]+e[i][0])*a,r+=(e[o][1]+e[i][1])*a}if(Math.abs(t)<1e-9){let t=0,n=0;for(let[r,i]of e)t+=r,n+=i;return[t/e.length,n/e.length]}return[n/(3*t),r/(3*t)]}function Xi(e,t,n,r,i,a=.5){let o=Wi(e.outer,t,n,r,i);if(o.length<3||Math.abs(Vi(o))<a)return null;let s=e.holes.map(e=>Wi(e,t,n,r,i)).filter(e=>e.length>=3&&Math.abs(Vi(e))>=a);return{outer:Hi(o,!0),holes:s.map(e=>Hi(e,!1))}}function Zi(e,t,n,r,i,a=.5){let[o,s,c,l]=qi(e.outer);if(c<=t||o>=r||l<=n||s>=i)return[];if(o>=t&&c<=r&&s>=n&&l<=i)return Math.abs(Vi(e.outer))>=a?[e]:[];let u=[[t,n],[r,n],[r,i],[t,i]];try{return ta(Bi.default.intersection(ea(e),[$i(u)]),a)}catch{let o=Xi(e,t,n,r,i,a);return o?[o]:[]}}function Qi(e){if(e.length<2)return e;try{let[t,...n]=e.map(ea);return ta(Bi.default.union(t,...n),0)}catch{return e}}var $i=e=>[...e,e[0]],ea=e=>[$i(e.outer),...e.holes.map($i)];function ta(e,t){let n=[];for(let[r,...i]of e){let e=r.slice(0,-1);e.length<3||Math.abs(Vi(e))<t||n.push({outer:Hi(e,!0),holes:i.map(e=>Hi(e.slice(0,-1),!1)).filter(e=>e.length>=3)})}return n}function na(e,t,n){let r=t/2;return[(e[0]+r)/t*n,(r-e[1])/t*n]}function ra(e,t,n,r){let i=0,a=1,o=t[0]-e[0],s=t[1]-e[1],c=[[-o,e[0]-n],[o,r-e[0]],[-s,e[1]-n],[s,r-e[1]]];for(let[e,t]of c)if(e===0){if(t<0)return null}else{let n=t/e;if(e<0?i=Math.max(i,n):a=Math.min(a,n),i>a)return null}return[[e[0]+i*o,e[1]+i*s],[e[0]+a*o,e[1]+a*s]]}function ia(e,t,n,r){let i=Math.floor(n[0]),a=Math.floor(n[1]),o=Math.floor(r[0]),s=Math.floor(r[1]),c=Math.abs(o-i),l=-Math.abs(s-a),u=i<o?1:-1,d=a<s?1:-1,f=c+l;for(;i>=0&&a>=0&&i<t&&a<t&&(e[a*t+i]=1),i!==o||a!==s;){let e=2*f;e>=l&&(f+=l,i+=u),e<=c&&(f+=c,a+=d)}}function aa(e,t,n=1024){if(!e.length)return null;let r=new Uint8Array(n*n),i=[],a=n+2;for(let o of e)for(let e=0;e+1<o.length;e++){let s=ra(na(o[e],t,n),na(o[e+1],t,n),-2,a);if(!s)continue;ia(r,n,s[0],s[1]);let c=s[1][0]-s[0][0],l=s[1][1]-s[0][1],u=Math.hypot(c,l);if(u<1e-6)continue;let d=Math.max(1,Math.floor(u/6));for(let e=0;e<d;e++){let t=(e+.5)/d,r=s[0][0]+c*t+-l/u*2.5,a=s[0][1]+l*t+c/u*2.5,o=Math.floor(r),f=Math.floor(a);o>=0&&f>=0&&o<n&&f<n&&i.push(f*n+o)}}if(!i.length)return null;let o=new Uint8Array(n*n),s=new Int32Array(n*n),c=0;for(let e of i)if(!(r[e]||o[e]))for(o[e]=1,s[c++]=e;c;){let e=s[--c],t=e%n,i=(e-t)/n;t>0&&!r[e-1]&&!o[e-1]&&(o[e-1]=1,s[c++]=e-1),t<n-1&&!r[e+1]&&!o[e+1]&&(o[e+1]=1,s[c++]=e+1),i>0&&!r[e-n]&&!o[e-n]&&(o[e-n]=1,s[c++]=e-n),i<n-1&&!r[e+n]&&!o[e+n]&&(o[e+n]=1,s[c++]=e+n)}for(let e=0;e<o.length;e++){if(!r[e]||o[e])continue;let t=e%n;(t>0&&o[e-1]===1||t<n-1&&o[e+1]===1||e>=n&&o[e-n]===1||e+n<o.length&&o[e+n]===1)&&(o[e]=2)}for(let e=0;e<o.length;e++)o[e]===2&&(o[e]=1);return{px:n,sizeM:t,data:o}}function oa(e,t,n){let[r,i]=na([t,n],e.sizeM,e.px),a=Math.min(e.px-1,Math.max(0,Math.floor(r))),o=Math.min(e.px-1,Math.max(0,Math.floor(i)));return e.data[o*e.px+a]===1}function sa(e){let t=0;for(let n=0;n<e.data.length;n++)t+=e.data[n];return t/e.data.length}function ca(e,t,n=1024){if(!e.length)return null;let r=(typeof OffscreenCanvas<`u`?new OffscreenCanvas(n,n):Object.assign(document.createElement(`canvas`),{width:n,height:n})).getContext(`2d`,{willReadFrequently:!0});if(!r)return null;let i=n/t,a=t/2;r.setTransform(i,0,0,-i,a*i,a*i),r.fillStyle=`#000`,r.beginPath();for(let t of e)for(let e of[t.outer,...t.holes])e.forEach(([e,t],n)=>n?r.lineTo(e,t):r.moveTo(e,t)),r.closePath();r.fill(`nonzero`);let o=r.getImageData(0,0,n,n).data,s=new Uint8Array(n*n),c=!1;for(let e=0;e<s.length;e++)o[e*4+3]>127&&(s[e]=1,c=!0);return c?{px:n,sizeM:t,data:s}:null}var la=1.4,ua=.45,da=1.5,fa=1.1,pa=4,ma=new Set([`lake`,`pond`,`reservoir`,`basin`,`wastewater`,`lagoon`,`oxbow`]),ha=class{polys;boxes;constructor(e){this.polys=e,this.boxes=e.map(e=>qi(e.outer))}has(e,t){for(let n=0;n<this.polys.length;n++){let r=this.boxes[n];if(e<r[0]||e>r[2]||t<r[1]||t>r[3])continue;let i=this.polys[n];if(Ji([e,t],i.outer)&&!i.holes.some(n=>Ji([e,t],n)))return!0}return!1}};function ga(e,t,n=!1){let r=[],i=e.length,a=n?i:i-1;for(let n=0;n<a;n++){let a=e[n],o=e[(n+1)%i],s=Math.max(1,Math.ceil(Math.hypot(o[0]-a[0],o[1]-a[1])/t));for(let e=0;e<s;e++)r.push([a[0]+(o[0]-a[0])*e/s,a[1]+(o[1]-a[1])*e/s])}return n||r.push(e[i-1]),r}function _a(e){let t=[e[0]];for(let n=1;n+1<e.length;n++){let r=t[t.length-1],i=e[n+1],a=e[n],o=Math.hypot(i[0]-r[0],i[1]-r[1])||1;Math.abs((i[0]-r[0])*(a[1]-r[1])-(i[1]-r[1])*(a[0]-r[0]))/o>.3&&t.push(a)}return t.push(e[e.length-1]),t}function va(e,t){let n=t/2,r=Ta(e,!1);return[$i([...e.map((e,t)=>[e[0]+r[t][0]*n,e[1]+r[t][1]*n]),...e.map((e,t)=>[e[0]-r[t][0]*n,e[1]-r[t][1]*n]).reverse()])]}var ya=e=>e.map(e=>e.map(([e,t])=>[Math.round(e*100)/100,Math.round(t*100)/100]));function ba(e){if(!e.length)return[];let t=e.map(ya);try{let[e,...n]=t;return Bi.default.union(e,...n)}catch{let e=[];for(let n of t)try{e=e.length?Bi.default.union(e,n):Bi.default.union(n)}catch{}return e}}function xa(e,t,n,r){let i=n.map(ea),a=[],o=[...n];for(let t of e)if(t.kind===`water`)for(let e of t.polys)e.outer.length<3||((t.cls&&ma.has(t.cls)?a:i).push(ea(e)),o.push(e));let s=new ha(o);for(let e of t){if(e.kind!==`river`&&e.kind!==`canal`)continue;let t=ga(e.pts,3),n=[],r=()=>{n.length>=2&&i.push(va(_a(n),e.widthM)),n=[]};for(let e=0;e<t.length;e++)s.has(t[e][0],t[e][1])?n.length&&(n.push(t[e]),r()):(!n.length&&e>0&&n.push(t[e-1]),n.push(t[e]));r()}let c=[$i([[-r,-r],[r,-r],[r,r],[-r,r]])];try{let e=i.length?Bi.default.intersection(ba(i),c):[],t=a.length?Bi.default.intersection(ba(a),c):[];return t.length&&e.length&&(t=Bi.default.difference(t,e)),[...ta(e,4).map(e=>({poly:e,quay:!0})),...ta(t,4).map(e=>({poly:e,quay:!1}))]}catch{return o.map(e=>({poly:e,quay:!0}))}}function Sa(e){let t=new ha(e.map(e=>e.poly));return(e,n)=>t.has(e,n)}function Ca(e,t,n){let{n:r,sizeM:i,elev:a}=e,o=i/(r-1),s=i/2,c=document.createElement(`canvas`);c.width=r,c.height=r;let l=c.getContext(`2d`,{willReadFrequently:!0});l.setTransform(1/o,0,0,1/o,s/o+.5,s/o+.5),l.fillStyle=`#fff`,l.beginPath();for(let e of t)for(let t of[e.poly.outer,...e.poly.holes])wa(l,t);l.fill(`nonzero`);let u=l.getImageData(0,0,r,r).data,d=n.length?ca(n,i,1024):null,f=new Uint8Array(r*r).fill(1),p=0;for(let e=0;e<r;e++)for(let t=0;t<r;t++)u[(e*r+t)*4+3]<128||d&&oa(d,-s+t*o,-s+e*o)||(f[e*r+t]=0,p++);let m=p;for(;p>0;){let e=[];for(let t=0;t<r;t++)for(let n=0;n<r;n++){let i=t*r+n;if(f[i])continue;let o=0,s=0;for(let e=-1;e<=1;e++)for(let i=-1;i<=1;i++){let c=n+i,l=t+e;!i&&!e||c<0||l<0||c>=r||l>=r||!f[l*r+c]||(o+=a[l*r+c],s++)}s&&e.push([i,o/s])}if(!e.length)break;for(let[t,n]of e)a[t]=n,f[t]=1;p-=e.length}return m}function wa(e,t){if(!(t.length<3)){e.moveTo(t[0][0],t[0][1]);for(let n=1;n<t.length;n++)e.lineTo(t[n][0],t[n][1]);e.closePath()}}function Ta(e,t){let n=e.length;return e.map((r,i)=>{let a=t?e[(i-1+n)%n]:e[Math.max(0,i-1)],o=t?e[(i+1)%n]:e[Math.min(n-1,i+1)],s=[r[0]-a[0],r[1]-a[1]],c=[o[0]-r[0],o[1]-r[1]],l=Math.hypot(s[0],s[1]),u=Math.hypot(c[0],c[1]),d=l>1e-6?[-s[1]/l,s[0]/l]:[0,0],f=u>1e-6?[-c[1]/u,c[0]/u]:[0,0];if(l<=1e-6)return f;if(u<=1e-6)return d;let p=d[0]+f[0],m=d[1]+f[1],h=Math.hypot(p,m);if(h<1e-6)return d;p/=h,m/=h;let g=Math.min(2,1/Math.max(.5,p*d[0]+m*d[1]));return[p*g,m*g]})}var Ea=class{pos=[];col=[];tri(e,t,n,r,i=r,a=r){this.pos.push(e[0],e[1],-e[2],t[0],t[1],-t[2],n[0],n[1],-n[2]);for(let e of[r,i,a])this.col.push(e.r,e.g,e.b)}wall(e,t,n,r,i,a,o,s,c){let l=[e[0],n,e[1]],u=[t[0],r,t[1]],d=[t[0],a,t[1]],f=[e[0],i,e[1]],p=t[0]-e[0];(t[1]-e[1])*o[0]-p*o[1]>=0?(this.tri(l,f,d,s,c,c),this.tri(l,d,u,s,c,s)):(this.tri(l,u,d,s,s,c),this.tri(l,d,f,s,c,c))}top(e,t,n,r,i,a,o){let s=[e[0],i,e[1]],c=[t[0],a,t[1]],l=[r[0],a,r[1]],u=[n[0],i,n[1]];this.tri(s,c,l,o),this.tri(s,l,u,o)}mesh(e){if(!this.pos.length)return null;let t=new ve;return t.setAttribute(`position`,new V(new Float32Array(this.pos),3)),t.setAttribute(`color`,new V(new Float32Array(this.col),3)),t.computeVertexNormals(),new q(t,e)}},Da=new z(`#c9c1b1`),Oa=new z(`#5f5a50`),ka=new z(`#8e8566`),Aa=new z(`#5c5844`),ja=`#5d9dc8`;function Ma(e,t,n,r,i){if(!e.length)return null;let a=Sa(e),o=new L,{n:s,sizeM:c}=t,l=c/(s-1),u=c/2,d=t=>{let n=document.createElement(`canvas`);n.width=s-1,n.height=s-1;let r=n.getContext(`2d`,{willReadFrequently:!0});r.setTransform(1/l,0,0,1/l,u/l,u/l),r.fillStyle=`#fff`,r.beginPath();for(let n of e)if(n.quay===t)for(let e of[n.poly.outer,...n.poly.holes])wa(r,e);r.fill(`nonzero`);let i=r.getImageData(0,0,s-1,s-1).data,a=new Uint8Array((s-1)*(s-1));for(let e=0;e<s-1;e++)for(let t=0;t<s-1;t++)if(i[(e*(s-1)+t)*4+3])for(let n=-1;n<=1;n++)for(let r=-1;r<=1;r++){let i=t+r,o=e+n;i>=0&&o>=0&&i<s-1&&o<s-1&&(a[o*(s-1)+i]=1)}return a},f=d(!0),p=d(!1),m=new Float32Array(s*s),h=new Int32Array(s*s).fill(-1),g=[],_=[];for(let[e,t]of[[p,ua],[f,la]])for(let n=0;n<s-1;n++)for(let r=0;r<s-1;r++)if(e[n*(s-1)+r])for(let e of[n*s+r,n*s+r+1,(n+1)*s+r,(n+1)*s+r+1])m[e]=Math.max(m[e],t);let v=(e,t)=>{let r=t*s+e;if(h[r]<0){let i=-u+e*l,a=-u+t*l;h[r]=g.length/3,g.push(i,n(i,a)-m[r],-a)}return h[r]};for(let e=0;e<s-1;e++)for(let t=0;t<s-1;t++){if(!f[e*(s-1)+t]&&!p[e*(s-1)+t])continue;let n=v(t,e),r=v(t+1,e),i=v(t,e+1),a=v(t+1,e+1);_.push(n,r,i,r,a,i)}let y=new ve;y.setAttribute(`position`,new V(new Float32Array(g),3)),y.setIndex(_);let b=new Float32Array(g.length);for(let e=1;e<b.length;e+=3)b[e]=1;y.setAttribute(`normal`,new V(b,3));let x=new q(y,new B({color:ja,roughness:.42,metalness:.05}));x.receiveShadow=!0,x.renderOrder=-1,o.add(x);let S=new Ea,C=new $a,w=new $a,T=new $a,E=r-.6;for(let t of e){let e=t.quay?la:ua,r=t.quay?da:fa,[o,s]=t.quay?[Da,Oa]:[ka,Aa];for(let c of[t.poly.outer,...t.poly.holes]){let l=ga(c,pa,!0),u=l.length;if(u<3)continue;let d=Ta(l,!0),f=[],p=[];for(let e=0;e<u;e++){let t=l[e],n=l[(e+1)%u],r=(t[0]+n[0])/2,o=(t[1]+n[1])/2,s=Math.abs(t[0])>E&&Math.abs(n[0])>E&&Math.sign(t[0])===Math.sign(n[0])||Math.abs(t[1])>E&&Math.abs(n[1])>E&&Math.sign(t[1])===Math.sign(n[1]),c=Math.hypot(n[0]-t[0],n[1]-t[1])||1,d=r+(n[1]-t[1])/c*1.2,m=o-(n[0]-t[0])/c*1.2,h=!s&&!a(d,m);f.push(h),p.push(h&&!i(r,o))}let m=r/2-.05;for(let t=0;t<u;t++){if(!f[t])continue;let r=(t+1)%u,i=l[t],a=l[r],c=[i[0]+d[t][0]*m,i[1]+d[t][1]*m],p=[a[0]+d[r][0]*m,a[1]+d[r][1]*m],h=n(i[0],i[1]),g=n(a[0],a[1]),_=Math.hypot(a[0]-i[0],a[1]-i[1])||1;S.wall(c,p,h+.08,g+.08,h-e-.6,g-e-.6,[-(a[1]-i[1])/_,(a[0]-i[0])/_],o,s)}let h=(e,t)=>{let n=e.indexOf(!1),r=[];for(let i=0;i<u;i++){let a=(Math.max(0,n)+i)%u;e[a]?(r.length||r.push(a),r.push((a+1)%u)):(r.length>=2&&t(r),r=[])}r.length>=2&&t(r)},g=t.quay?w:T;h(p,e=>g.add(e.map(e=>l[e]),r,.08,n));let _=(t,r)=>n(t,r)-e,v=(e,t)=>e.map(e=>[l[e][0]+d[e][0]*t,l[e][1]+d[e][1]*t]);t.quay&&h(f,e=>{C.add(v(e,m+.7),1.4,.04,_)})}}let D=new B({vertexColors:!0,roughness:.9,metalness:0}),O=S.mesh(D);return O&&(O.renderOrder=-1,O.castShadow=!0,O.receiveShadow=!0,o.add(O)),o.add(C.mesh(`#4f87aa`,-1)),o.add(w.mesh(`#b4afa5`,0),T.mesh(`#8f8a69`,0)),o}var Na=new z(`#d8d2c5`),Pa=new z(`#a59d8e`),Fa=new z(`#6f695f`),Ia=new z(`#8f887b`);function La(e){return e.train?13:e.tram?6:e.kind===`path`?Math.max(e.w,2.4)+1.2:e.w+5}function Ra(e,t,n){let r=new Ea;for(let i of e.lines){if(!i.bridge)continue;let e=ga(i.pts,pa),a=e.length;if(a<2)continue;let o=za(e,n);if(!o.some(Boolean))continue;let s=La(i)/2,c=Ta(e,!1),l=i.train?.7:.95,u=i.kind===`path`?.3:.55;for(let n=0;n+1<a;n++){if(!o[n])continue;let i=e[n],d=e[n+1],f=t(i[0],i[1]),p=t(d[0],d[1]);for(let e of[1,-1]){let t=[c[n],c[n+1]].map(t=>[t[0]*e,t[1]*e]),a=[i[0]+t[0][0]*s,i[1]+t[0][1]*s],o=[d[0]+t[1][0]*s,d[1]+t[1][1]*s],m=[i[0]+t[0][0]*(s-u),i[1]+t[0][1]*(s-u)],h=[d[0]+t[1][0]*(s-u),d[1]+t[1][1]*(s-u)],g=Math.hypot(d[0]-i[0],d[1]-i[1])||1,_=[-(d[1]-i[1])/g*e,(d[0]-i[0])/g*e],v=[-_[0],-_[1]];r.wall(a,o,f+l,p+l,f-1.1,p-1.1,_,Pa,Fa),r.wall(m,h,f+l,p+l,f+.05,p+.05,v,Pa,Pa),e===1?r.top(m,h,a,o,f+l,p+l,Na):r.top(a,o,m,h,f+l,p+l,Na)}for(let[e,f,p]of[[n,i,-1],[n+1,d,1]]){if(!(p<0?n===0||!o[n-1]:n+1===a-1||!o[n+1]))continue;let m=t(f[0],f[1]),h=Math.hypot(d[0]-i[0],d[1]-i[1])||1,g=[(d[0]-i[0])/h*p,(d[1]-i[1])/h*p];for(let t of[1,-1]){let n=[c[e][0]*t,c[e][1]*t],i=[f[0]+n[0]*s,f[1]+n[1]*s],a=[f[0]+n[0]*(s-u),f[1]+n[1]*(s-u)];r.wall(i,a,m+l,m+l,m+.05,m+.05,g,Pa,Pa)}}}let d=[],f=n=>{if(n.length<6)return;let o=n.length*pa,c=Math.max(1,Math.round(o/30)-1);for(let o=1;o<=c;o++){let l=n[Math.floor(o*n.length/(c+1))],u=e[l],d=e[Math.min(a-1,l+1)],f=Math.hypot(d[0]-u[0],d[1]-u[1])||1,p=[(d[0]-u[0])/f,(d[1]-u[1])/f],m=[-p[1],p[0]],h=t(u[0],u[1]),g=Math.max(1,s-1.2),_=i.kind===`path`?.4:.9,v=(e,t)=>[u[0]+m[0]*e+p[0]*t,u[1]+m[1]*e+p[1]*t],y=[v(g,-_),v(g,_),v(-g,_),v(-g,-_)];for(let e=0;e<4;e++){let t=y[e],n=y[(e+1)%4],i=(t[0]+n[0])/2-u[0],a=(t[1]+n[1])/2-u[1];r.wall(t,n,h-1,h-1,h-7,h-7,[i,a],Ia,Fa)}}};for(let t=0;t+1<a;t++){let r=[(e[t][0]+e[t+1][0])/2,(e[t][1]+e[t+1][1])/2];n(r[0],r[1])?d.push(t):(f(d),d=[])}f(d)}let i=r.mesh(new B({vertexColors:!0,roughness:.85,metalness:0}));return i?(i.castShadow=!0,i.receiveShadow=!0,i):null}function za(e,t){let n=e.length,r=[];for(let i=0;i+1<n;i++)r.push(t((e[i][0]+e[i+1][0])/2,(e[i][1]+e[i+1][1])/2));return r.map((e,t)=>e||!!r[t-1]||!!r[t+1])}function Ba(e,t){let n=ga(e,pa),r=za(n,t),i=[],a=[];for(let e=0;e<r.length;e++)r[e]?(a.length||a.push(n[e]),a.push(n[e+1])):a.length&&(i.push(a),a=[]);return a.length&&i.push(a),i}function Va(e){let t=e.lines.filter(e=>e.bridge),n=t.map(e=>{let t=La(e)/2,[n,r,i,a]=qi(e.pts);return[n-t,r-t,i+t,a+t]});return(e,r)=>{for(let i=0;i<t.length;i++){let a=n[i];if(e<a[0]||e>a[2]||r<a[1]||r>a[3])continue;let o=t[i],s=La(o)/2-.4;for(let t=0;t+1<o.pts.length;t++){let[n,i]=o.pts[t],[a,c]=o.pts[t+1],l=a-n,u=c-i,d=Math.max(0,Math.min(1,((e-n)*l+(r-i)*u)/(l*l+u*u||1)));if(Math.hypot(n+l*d-e,i+u*d-r)<=s)return!0}}return!1}}var Ha=.82,Ua=class{net;any;portals=[];constructor(e){this.net=e,e.lines.forEach((t,n)=>{if(t.tunnel&&t.drive)for(let r of[0,1]){if(!t.portal[r])continue;let i=r?t.len-t.mouth[1]:t.mouth[0],[a,o]=e.point(n,i),[s,c]=e.heading({line:n,s:i,dir:r?-1:1});this.portals.push({x:a,y:o,hx:s,hy:c,half:Wa(t.w),bore:t.bore})}}),this.any=this.portals.length>0}step(e){if(!this.any){e.under=!1;return}let t=-1;if(e.under){let n=this.net.nearest(e.x,e.y,25,`drive`,!1,!0);n&&(t=this.net.lines[n.line].bore)}let n=null,r=14;for(let i of this.portals){if(t>=0&&i.bore!==t)continue;let a=Math.abs(i.x-e.x)+Math.abs(i.y-e.y);a<r&&(r=a,n=i)}if(n){let t=(e.x-n.x)*n.hx+(e.y-n.y)*n.hy,r=(e.x-n.x)*n.hy-(e.y-n.y)*n.hx,i=Math.max(.6,n.half-e.r);if(!e.under){let a=Math.hypot(e.vx,e.vy);t>-4&&t<12&&Math.abs(r)<=i+.5&&a>.3&&e.vx*n.hx+e.vy*n.hy>Ha*a&&(e.under=!0);return}if(t<0){if(t<-5||Math.abs(r)>i+1){e.under=!1;return}Math.abs(r)>i&&Ga(e,Math.sign(r)*n.hy,-Math.sign(r)*n.hx,Math.abs(r)-i);return}}if(!e.under)return;let i=this.net.nearest(e.x,e.y,25,`drive`,!1,!0);if(!i){e.under=!1;return}let a=Math.max(.6,Wa(this.net.lines[i.line].w)-e.r);i.d>a&&Ga(e,(e.x-i.x)/i.d,(e.y-i.y)/i.d,i.d-a)}};function Wa(e){return Math.max(e/2,3)+.6}function Ga(e,t,n,r){e.x-=t*r,e.y-=n*r;let i=e.vx*t+e.vy*n;i>0&&(e.vx-=1.15*i*t,e.vy-=1.15*i*n,e.hit(i))}var Ka=3.2;function qa(e){let t=e.getAttribute(`normal`);if(!t)return;let n=t.array;for(let e=0;e<n.length;e+=3){let t=n[e]*Ka,r=n[e+2]*Ka,i=Math.hypot(t,n[e+1],r)||1;n[e]=t/i,n[e+1]/=i,n[e+2]=r/i}t.needsUpdate=!0}var Ja=5,Ya=5;function Xa(e,t){let n=new Float32Array(e.length);for(let r=0;r<t.length;r+=3){let i=t[r]*3,a=t[r+1]*3,o=t[r+2]*3,s=e[a]-e[i],c=e[a+1]-e[i+1],l=e[a+2]-e[i+2],u=e[o]-e[i],d=e[o+1]-e[i+1],f=e[o+2]-e[i+2],p=c*f-l*d,m=l*u-s*f,h=s*d-c*u;m<0&&(p=-p,m=-m,h=-h),n[i]+=p,n[i+1]+=m,n[i+2]+=h,n[a]+=p,n[a+1]+=m,n[a+2]+=h,n[o]+=p,n[o+1]+=m,n[o+2]+=h}for(let e=0;e<n.length;e+=3){let t=Math.hypot(n[e],n[e+1],n[e+2])||1;n[e]*=Ka,n[e+2]*=Ka,n[e+1]=Math.max(n[e+1],t*.05);let r=Math.hypot(n[e],n[e+1],n[e+2]);r>0?(n[e]/=r,n[e+1]/=r,n[e+2]/=r):n[e+1]=1}return n}function Za(e,t=.3){e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, ${t.toFixed(2)}, 0.0));
gl_Position.z = nearer.z / nearer.w * gl_Position.w;`)},e.customProgramCacheKey=()=>`over-ground-${t}`}function Qa(e){e.traverse(e=>{e.renderOrder=10})}var $a=class{pos=[];idx=[];add(e,t,n,r){let i=[e[0]];for(let t=1;t<e.length;t++){let n=e[t-1],r=e[t],a=Math.max(1,Math.ceil(Math.hypot(r[0]-n[0],r[1]-n[1])/Ja));for(let e=1;e<=a;e++)i.push([n[0]+(r[0]-n[0])*e/a,n[1]+(r[1]-n[1])*e/a])}let a=t/2,o=Math.max(1,Math.ceil(t/Ya)),s=this.pos.length/3;for(let e=0;e<i.length;e++){let t=i[Math.max(0,e-1)],c=i[Math.min(i.length-1,e+1)],l=i[e],u=-(l[1]-t[1]),d=l[0]-t[0],f=-(c[1]-l[1]),p=c[0]-l[0],m=Math.hypot(u,d),h=Math.hypot(f,p);m>1e-6&&(u/=m,d/=m),h>1e-6&&(f/=h,p/=h),m<=1e-6&&([u,d]=[f,p]),h<=1e-6&&([f,p]=[u,d]);let g=u+f,_=d+p,v=Math.hypot(g,_);v<1e-6?[g,_]=[u,d]:(g/=v,_/=v);let y=Math.min(1.8,1/Math.max(.2,g*u+_*d));for(let e=0;e<=o;e++){let t=1-2*e/o,i=l[0]+g*a*y*t,s=l[1]+_*a*y*t;this.pos.push(i,r(i,s)+n,-s)}if(e>0){let t=o+1;for(let n=0;n<o;n++){let r=s+e*t+n;this.idx.push(r-t,r-t+1,r,r-t+1,r+1,r)}}}}disc(e,t,n,r,i){let a=this.pos.length/3;this.pos.push(e,i(e,t)+r,-t);for(let a=0;a<10;a++){let o=a/10*Math.PI*2,s=e+Math.cos(o)*n,c=t+Math.sin(o)*n;this.pos.push(s,i(s,c)+r,-c)}for(let e=0;e<10;e++)this.idx.push(a,a+1+e,a+1+(e+1)%10)}geometry(){let e=new ve;return e.setAttribute(`position`,new V(Float32Array.from(this.pos),3)),e.setIndex(new V(Uint32Array.from(this.idx),1)),e}mesh(e,t){let n=new ve;n.setAttribute(`position`,new V(Float32Array.from(this.pos),3)),n.setIndex(new V(Uint32Array.from(this.idx),1)),n.setAttribute(`normal`,new V(Xa(this.pos,this.idx),3));let r=new B({color:e,roughness:.95,metalness:0,side:2,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4,depthWrite:!1});Za(r);let i=new q(n,r);return i.renderOrder=t,i.receiveShadow=!0,i}};function eo(e,t){let n=0;for(;n<e.pts.length-2&&e.cum[n+1]<t;)n++;let r=(t-e.cum[n])/Math.max(1e-6,e.cum[n+1]-e.cum[n]);return[e.pts[n][0]+(e.pts[n+1][0]-e.pts[n][0])*r,e.pts[n][1]+(e.pts[n+1][1]-e.pts[n][1])*r]}function to(e,t){let n=0,r=0;for(let i=0;i+1<e.pts.length;i++)n++,t((e.pts[i][0]+e.pts[i+1][0])/2,(e.pts[i][1]+e.pts[i+1][1])/2)&&r++;return n>0&&r/n>.5}function no(e,t,n){let r=[],i=t=>{let n=0;for(;n<e.pts.length-2&&e.cum[n+1]<t;)n++;let r=(t-e.cum[n])/Math.max(1e-6,e.cum[n+1]-e.cum[n]);return[e.pts[n][0]+(e.pts[n+1][0]-e.pts[n][0])*r,e.pts[n][1]+(e.pts[n+1][1]-e.pts[n][1])*r]};for(let a=n/2;a+t<e.len;a+=t+n)r.push([i(a),i(a+t)]);return r}function ro(e,t){return e.map((n,r)=>{let i=e[Math.max(0,r-1)],a=e[Math.min(e.length-1,r+1)],o=Math.hypot(a[0]-i[0],a[1]-i[1])||1;return[n[0]-(a[1]-i[1])/o*t,n[1]+(a[0]-i[0])/o*t]})}async function io(e,t,n,r=()=>!1,i=()=>!1){let a=new $a,o=new $a,s=new $a,c=new $a,l=new $a,u=new $a,d=new $a,f=new $a,p=new $a,m=new $a,h=new $a,g=new $a,_=oo.map(()=>new $a),v=[],y=[],b=[],x=[],S=new $a,C=new $a,w=e.lines.reduce((e,t)=>e+(t.train?t.len:0),0)>2e4?1.9:.8;for(let n of e.lines)if(n.tunnel){if(!n.drive)continue;let e=Math.max(n.w/2,3)+.6,[r,i]=[n.portal[0]?n.mouth[0]:0,n.portal[1]?n.mouth[1]:0];for(let s of[0,1]){if(r>0||i>0){let e=[],[c,l]=s?[n.len-i,n.len]:[0,r];if(l-c>.5){for(let t=0;t<=4;t++)e.push(eo(n,c+(l-c)*t/4));a.add(e,n.w+4,.07,t),o.add(e,n.w,.12,t)}}if(!n.portal[s])continue;let c=s?n.len-i:r,l=Math.min(9,n.len-r-i);if(l<1)continue;let u=Math.min(ao,l*.6),d=e=>eo(n,s?c-e:c+e),f=[];for(let e=0;e<=4;e++)f.push(d((u+.6)*e/4));o.add(f,n.w,.12,t);for(let e=0;e<oo.length;e++)_[e].add([d(u*e/oo.length),d(e===oo.length-1?u+.6:u*(e+1)/oo.length)],n.w+.4,.14+e*.005,t);let[p,m]=f[0],[h,g]=d(u),v=Math.hypot(h-p,g-m)||1,[y,b]=[(h-p)/v,(g-m)/v];x.push({x:h,y:g,hx:y,hy:b,half:e,wall:u})}}else{if(n.bridge&&!n.tram&&!n.train)for(let e of Ba(n.pts,i))p.add(e,La(n),.03,t);if(n.tram||n.train){let e=n.train?.78:.72;if(n.bridge&&p.add(n.pts,n.train?13:6,.02,t),n.train){u.add(n.pts,3.6,.04,t);for(let e of no(n,.34,w))d.add(e,2.7,.06,t)}else f.add(n.pts,2,.14,t);l.add(ro(n.pts,e),.22,.18,t),l.add(ro(n.pts,-e),.22,.18,t)}else if(n.steps){m.add(n.pts,3,.05,t);for(let e of no(n,.3,.55))h.add(e,3,.07,t)}else if(n.kind===`path`&&!n.bridge&&to(n,r)){S.add(n.pts,2.4,.06,t);for(let e of no(n,.07,.9))C.add(e,2.4,.08,t)}else if(n.kind===`path`)s.add(n.pts,n.w,.05,t);else{a.add(n.pts,n.w+4,.07,t),o.add(n.pts,n.w,.12,t);for(let r of[0,1]){if(n.ends[r].some(t=>e.lines[t.line].drive))continue;let[i,s]=n.pts[r?n.pts.length-1:0];a.disc(i,s,n.w/2+2,.07,t),o.disc(i,s,n.w/2,.12,t)}if(n.traffic&&n.w>=7.5)for(let e of no(n,3,6))c.add(e,.28,.17,t);if(n.traffic)for(let e=11;e+6<n.len;e+=22){let r=eo(n,e),i=eo(n,e+6),a=t(i[0],i[1])-t(r[0],r[1]);if(Math.abs(a)<.6)continue;let[o,s]=a>0?[r,i]:[i,r],c=(s[0]-o[0])/6,l=(s[1]-o[1])/6,u=(r[0]+i[0])/2,d=(r[1]+i[1])/2,f=Math.min(1.5,n.w/2-.7),p=[u+c*.9,d+l*.9];for(let e of[-1,1])g.add([[u-c*.9-l*f*e,d-l*.9+c*f*e],p],.34,.17,t)}}}for(let e of so(x)){let n=co(e,t);v.push(...n.concrete),y.push(...n.earth),b.push(...n.dark)}await n();let T=new L;T.add(p.mesh(`#9a958b`,1),m.mesh(`#d8d0c0`,1),h.mesh(`#8f8676`,2),g.mesh(`#c9c3b4`,6),u.mesh(`#a39a8b`,1),d.mesh(`#6f6355`,2),s.mesh(ki.path,3),S.mesh(`#b08a5e`,3),C.mesh(`#7d5f3e`,4),a.mesh(ki.roadCasing,4),o.mesh(ki.roadFill,5),c.mesh(`#e9e6dc`,6),f.mesh(`#3a3e45`,7),l.mesh(`#c3c8d0`,8),..._.map((e,t)=>e.mesh(oo[t],6)));for(let[e,t]of[[v,`#d9d3c7`],[y,ki.forest],[b,`#121417`]]){if(!e.length)continue;let n=new q(Di(e),new B({color:t,roughness:.9,metalness:0}));for(let t of e)t.dispose();n.castShadow=t!==`#121417`,n.receiveShadow=!0,T.add(n)}return T}var ao=4.5,oo=[`#5a5f66`,`#3c4047`,`#25282d`,`#141619`];function so(e){let t=e.map((e,t)=>t),n=e=>t[e]===e?e:t[e]=n(t[e]);for(let r=0;r<e.length;r++)for(let i=r+1;i<e.length;i++){let[a,o]=[e[r],e[i]];if(a.hx*o.hx+a.hy*o.hy<.6)continue;let[s,c]=[o.x-a.x,o.y-a.y];Math.abs(s*a.hx+c*a.hy)>12||Math.abs(s*-a.hy+c*a.hx)>a.half+o.half+3||(t[n(r)]=n(i))}let r=new Map;e.forEach((e,t)=>r.set(n(t),[...r.get(n(t))??[],e]));let i=[];for(let e of r.values()){if(e.length===1){i.push(e[0]);continue}let[t,n]=e.reduce(([e,t],n)=>[e+n.hx,t+n.hy],[0,0]),r=Math.hypot(t,n)||1;[t,n]=[t/r,n/r];let[a,o]=[-n,t],[s,c]=[e[0].x,e[0].y],l=e.map(e=>(e.x-s)*t+(e.y-c)*n),u=e.map(e=>(e.x-s)*a+(e.y-c)*o),d=Math.min(...l),f=Math.min(...e.map((e,t)=>u[t]-e.half)),p=Math.max(...e.map((e,t)=>u[t]+e.half)),m=(f+p)/2;i.push({x:s+t*d+a*m,y:c+n*d+o*m,hx:t,hy:n,half:(p-f)/2,wall:Math.min(...e.map(e=>e.wall))})}let a=(e,t)=>{let[n,r]=[t.x-e.x,t.y-e.y],i=n*e.hx+r*e.hy;return i>-1&&i<13&&Math.abs(n*-e.hy+r*e.hx)<e.half+2};return i.sort((e,t)=>t.half-e.half),i.filter((e,t)=>!i.slice(0,t).some(t=>a(t,e)))}function co({x:e,y:t,hx:n,hy:r,half:i,wall:a},o){let s=-r,c=n,l=o(e,t),u=l;for(let a of[-1,0,1])for(let l of[-8,-4,0,4,10])u=Math.min(u,o(e+s*(i+2)*a+n*l,t+c*(i+2)*a+r*l));u-=2;let d=Math.atan2(r,n),f=(i,a,o,l,f,p,m=u)=>{let h=new Ge(o,f-m,l);if(p){let e=h.attributes.position,t=(f+m)/2;for(let n=0;n<e.count;n++)Math.sign(e.getX(n))===p.end&&e.getY(n)>0&&e.setY(n,p.top-t);h.computeVertexNormals()}return h.rotateY(d),h.translate(e+n*i+s*a,(f+m)/2,-(t+r*i+c*a)),h},p=l+5,m=l+3.6,h=.9,g=1.4,_=i*2,v=[f(h/2,0,h,_,p,void 0,m),...[-1,1].map(e=>f(h/2,e*(i+g/2),h,g,p)),...a>1?[-1,1].map(e=>f(-a/2,e*(i+.35),a,.7,p-.4,{end:-1,top:l+.6})):[]],y=[f(1.5,0,1.2,_,m,void 0,l+.05)];return{concrete:v,earth:[f(6.9,0,12,_+g*2+1,p-.2,{end:1,top:l-.3})],dark:y}}function lo(e,t,n){let r=new $a;for(let i of t){let t=e.lines[i],a=Math.max(t.w/2,3)+.6,[o,s]=[t.portal[0]?t.mouth[0]:0,t.portal[1]?t.mouth[1]:0];for(let e=o+1.25;e+3<t.len-s;e+=5.5)for(let i of[-1,1])r.add(ro([eo(t,e),eo(t,e+3)],a*i),.5,.1,n)}return r.mesh(`#3b4048`,9)}function uo(e){for(let t of e.children)t.geometry.dispose(),t.material.dispose()}var fo=1.75,po=1.5,mo=[`#d9534f`,`#3f7fbf`,`#e8c547`,`#5aa469`,`#8e6bbf`,`#e07b39`,`#f2f2f2`,`#3a3f47`,`#4fb3bf`,`#d87ca8`],ho=[`#3a3f47`,`#5b4a3a`,`#2b3a55`,`#7a2f2f`,`#2f4f3a`,`#6b7380`,`#b9a88c`,`#4a3550`],go=[`#2b3a55`,`#3a3f47`,`#5b4a3a`,`#22252b`,`#6b7380`,`#7d6a4f`,`#3d5a80`,`#2f4f3a`],_o=[`#f3d6bb`,`#e6bd98`,`#c99168`,`#9a6544`,`#6b4530`],vo=[`#2a1d15`,`#4a3020`,`#7a4a22`,`#d9b56c`,`#1c1c1c`,`#b8b2a8`,`#a8452a`,`#3b2a20`],yo=[`#c0392b`,`#e8c547`,`#2a9d8f`,`#f2f2f2`,`#d35f8d`,`#e07b39`,`#5b8c5a`,`#3f7fbf`],bo=[`#2b3a55`,`#c0392b`,`#f2f2f2`,`#3a3f47`,`#5aa469`,`#e8c547`],xo=[`#3a3f47`,`#7a4a22`,`#b03a2e`,`#2b3a55`,`#5b8c5a`,`#e07b39`],So=[`#e8e2d5`,`#c0392b`,`#f2f2f2`,`#b9a88c`,`#2a9d8f`,`#e8c547`],Co=(e,t=Math.random)=>e[Math.floor(t()*e.length)],wo=[`short`,`short`,`short`,`short`,`short`,`long`,`long`,`long`,`bun`,`bald`];function To(e,t=!1,n=Math.random){let r={shirt:e??(t&&n()<.5?Co(ho,n):Co(mo,n)),trousers:Co(go,n),skin:Co(_o,n),hair:Co(vo,n),cut:Co(wo,n),tall:.93+n()*.14,broad:.9+n()*.22};if(t){let e=Co(yo,n);n()<.55&&(r.hat={kind:`beanie`,colour:e}),n()<.45&&(r.scarf=n()<.5?e:Co(yo,n))}else n()<.14&&(r.hat={kind:`cap`,colour:Co(bo,n)});let i=n();return i<.16?r.carry={kind:`rucksack`,colour:Co(xo,n)}:i<(t?.36:.28)&&(r.carry={kind:`bag`,colour:Co(So,n)}),r}function Eo(e){let t=(t,n)=>t[Math.floor(Math.abs(e)/n)%t.length],n={shirt:t(mo,1),trousers:t(go,11),skin:t(_o,131),hair:t(vo,1543),cut:t(wo,7),tall:.94+t([0,.05,.1,.03,.12],17),broad:.92+t([.06,0,.16,.1],29)};return Math.floor(Math.abs(e)/5)%6==0&&(n.hat={kind:`cap`,colour:t(bo,37)}),n}function Do(){return{shirt:`#1d3f8f`,trousers:`#1a2233`,skin:Co(_o),hair:Co(vo),cut:Co([`short`,`short`,`long`,`bun`]),hat:{kind:`cap`,colour:`#16234a`}}}function Oo(e,t=1){return e.setAttribute(`color`,new V(new Float32Array(e.getAttribute(`position`).count*3).fill(t),3)),e}var ko=(e,t,n,r,i,a)=>new Ge(e,t,n).translate(r,i,a),Ao=(e,t,n,r,i=8,a=6)=>new le(e,i,a).translate(t,n,r),jo=(e,t,n,r,i,o,s=6)=>new a(e,t,n,s).translate(r,i,o),Mo=(e,t,n,r,i,a)=>new le(e,10,5,0,Math.PI*2,0,Math.PI*t).rotateZ(n).translate(r,i,a);function No(...e){let t=Di(e.map(e=>e.getAttribute(`color`)?e:Oo(e)));if(!t)throw Error(`a figure’s part could not be put together`);return t}var Po=.84,Fo=.1,Io=1.4,Lo=.3,Ro=1.46,zo=.19,Bo=.165,Vo=No(jo(.095,.07,.76,0,-.38,0),Oo(ko(.27,.09,.14,.06,-.795,0),.3)),Ho=No(jo(.078,.062,.5,0,-.25,0)),Uo=No(Ao(.07,0,-.55,0,6,4)),Wo=No(new a(1,.8,.56,10).scale(.15,1,.27).translate(0,.28,0),new le(1,10,4,0,Math.PI*2,0,Math.PI/2).scale(.15,.07,.27).translate(0,.56,0)),Go=No(Ao(Bo,0,zo,0,10,8),jo(.06,.07,.1,0,0,0),ko(.07,.05,.06,.17500000000000002,.17,0)),Ko=()=>Mo(.182,.5,.95,-.012,zo,0),qo=No(Ko()),Jo=No(Ko(),new le(1,8,6).scale(.115,.23,.175).translate(-.135,.06,0)),Yo=No(Ko(),Ao(.08,-.18,.3,0,6,5)),Xo=No(Mo(.195,.5,.3,-.005,.2,0),Oo(new a(.199,.199,.06,10).rotateZ(.3).translate(-.005,.21,0),.72),Ao(.062,-.05,.4,0,6,5)),Zo=No(Mo(.19,.5,.35,-.008,.2,0),Oo(ko(.17,.025,.22,.24,.24,0),.8)),Qo=No(new a(.2,.225,.1,10).translate(.01,0,0),ko(.24,.05,.1,-.28,-.03,.08)),$o=No(ko(.19,.4,.34,-.235,.33,0),Oo(ko(.2,.07,.3,-.235,.555,0),.72)),es=No(ko(.26,.26,.1,0,-.76,0),Oo(ko(.2,.03,.03,0,-.62,0),.6)),ts=.8,ns=.22,rs=[.02,Ro,0],is=[0,Io,Lo],as=[0,Io,-.3],os=e=>e.cut??`short`,ss=[{name:`leg`,geo:Vo,colour:e=>e.trousers,at:[0,Po,Fo],swing:1,twist:!1,shadow:!0},{name:`leg`,geo:Vo,colour:e=>e.trousers,at:[0,Po,-.1],swing:-1,twist:!1,shadow:!0},{name:`arm`,geo:Ho,colour:e=>e.shirt,at:is,swing:-.8,twist:!0,shadow:!0},{name:`arm`,geo:Ho,colour:e=>e.shirt,at:as,swing:ts,twist:!0,shadow:!0},{name:`hand`,geo:Uo,colour:e=>e.skin,at:is,swing:-.8,twist:!0,shadow:!1},{name:`hand`,geo:Uo,colour:e=>e.skin,at:as,swing:ts,twist:!0,shadow:!1},{name:`torso`,geo:Wo,colour:e=>e.shirt,at:[0,Po,0],swing:0,twist:!0,shadow:!0},{name:`head`,geo:Go,colour:e=>e.skin,at:rs,swing:0,twist:!1,shadow:!0},{name:`short`,geo:qo,colour:e=>!e.hat&&os(e)===`short`?e.hair:null,at:rs,swing:0,twist:!1,shadow:!1},{name:`long`,geo:Jo,colour:e=>os(e)===`long`?e.hair:null,at:rs,swing:0,twist:!1,shadow:!1},{name:`bun`,geo:Yo,colour:e=>!e.hat&&os(e)===`bun`?e.hair:null,at:rs,swing:0,twist:!1,shadow:!1},{name:`beanie`,geo:Xo,colour:e=>e.hat?.kind===`beanie`?e.hat.colour:null,at:rs,swing:0,twist:!1,shadow:!1},{name:`cap`,geo:Zo,colour:e=>e.hat?.kind===`cap`?e.hat.colour:null,at:rs,swing:0,twist:!1,shadow:!1},{name:`scarf`,geo:Qo,colour:e=>e.scarf??null,at:[0,1.43,0],swing:0,twist:!0,shadow:!1},{name:`rucksack`,geo:$o,colour:e=>e.carry?.kind===`rucksack`?e.carry.colour:null,at:[0,Po,0],swing:0,twist:!0,shadow:!1},{name:`bag`,geo:es,colour:e=>e.carry?.kind===`bag`?e.carry.colour:null,at:is,swing:-.8,twist:!0,shadow:!1}];ss.map(e=>e.name);var cs=e=>new B({color:e,roughness:.8,vertexColors:!0});function ls(e,t,n){e.phase=(e.phase+t/fo/po*Math.PI*2)%(Math.PI*2);let r=n>.2?Math.min(.85,.3+n*.1):0;e.swing+=(r-e.swing)*Math.min(1,.25+t)}var us=new Se,ds=new C,fs=new w,ps=new w(1,1,1);function ms(e,t,n){let r=Math.sin(t.phase)*t.swing,i=r*e.swing,a=e.twist?-r*ns:0,o=e.name===`leg`?0:Math.abs(Math.cos(t.phase))*t.swing*.05,[s,c,l]=e.at,u=Math.cos(a),d=Math.sin(a);return us.setFromEuler(ds.set(0,a,i)),n.compose(fs.set(s*u+l*d,c+o,l*u-s*d),us,ps)}var hs=(e,t)=>t.set(fo*(e.broad??1),fo*(e.tall??1),fo*(e.broad??1));function gs(e){let t=new L,n=new L;return hs(e,n.scale),n.name=`figure`,ss.forEach((t,r)=>{let i=t.colour(e);if(i===null)return;let a=new q(t.geo,cs(i));a.castShadow=t.shadow,a.matrixAutoUpdate=!1,a.userData.part=r,n.add(a)}),t.add(n),vs(t,{phase:0,swing:0}),t}var _s=new _e;function vs(e,t){let n=e.getObjectByName(`figure`);if(n)for(let e of n.children)e.matrix.copy(ms(ss[e.userData.part],t,_s)),e.matrixWorldNeedsUpdate=!0}var ys=class{max;group=new L;meshes;used;looks=[];worn;size;hidden=new _e().makeScale(0,0,0);top=0;constructor(e){this.max=e,this.used=Array(e).fill(!1),this.worn=Array.from({length:e},()=>ss.map(()=>!1)),this.size=Array.from({length:e},()=>new w(fo,fo,fo)),this.meshes=ss.map(t=>{let n=new R(t.geo,cs(`#ffffff`),e);n.name=t.name,n.castShadow=t.shadow,n.frustumCulled=!1,n.count=0;for(let t=0;t<e;t++)n.setMatrixAt(t,this.hidden),n.setColorAt(t,bs);return n}),this.group.add(...this.meshes),Qa(this.group)}add(e){let t=this.used.indexOf(!1);if(t<0)return-1;this.used[t]=!0,this.looks[t]=e,hs(e,this.size[t]),this.meshes.forEach((n,r)=>{let i=ss[r].colour(e);this.worn[t][r]=i!==null,n.setMatrixAt(t,this.hidden),n.instanceMatrix.needsUpdate=!0,i!==null&&(n.setColorAt(t,xs.set(i)),n.instanceColor&&(n.instanceColor.needsUpdate=!0))}),this.top=Math.max(this.top,t+1);for(let e of this.meshes)e.count=this.top;return t}remove(e){if(!(e<0||!this.used[e])){this.used[e]=!1;for(let t of this.meshes)t.setMatrixAt(e,this.hidden),t.instanceMatrix.needsUpdate=!0;for(;this.top>0&&!this.used[this.top-1];)this.top--;for(let e of this.meshes)e.count=this.top}}clear(){for(let e=0;e<this.max;e++)this.remove(e)}place(e,t,n,r,i,a,o){if(e<0||!this.used[e])return;us.setFromEuler(ds.set(0,i,o?Math.PI/2:0)),Ss.compose(fs.set(t,n+(o?.3:0),r),us,this.size[e]);let s=o?ws:a,c=this.worn[e];this.meshes.forEach((t,n)=>{c[n]&&(t.setMatrixAt(e,Cs.multiplyMatrices(Ss,ms(ss[n],s,_s))),t.instanceMatrix.needsUpdate=!0)})}dispose(){for(let e of this.meshes)e.dispose(),e.material.dispose()}},bs=new z(`#ffffff`),xs=new z,Ss=new _e,Cs=new _e,ws={phase:0,swing:0},Ts=e=>Math.min(70,25+Math.max(0,e)*1.2);function Es(e,t,n,r){if(!e||e.length<2)return null;let i=0,a=0,o=1/0;for(let r=0;r+1<e.length;r++){let[s,c]=e[r],[l,u]=e[r+1],d=l-s,f=u-c,p=d*d+f*f,m=p>0?Math.max(0,Math.min(1,((t-s)*d+(n-c)*f)/p)):0,h=Math.hypot(s+d*m-t,c+f*m-n);h<o&&(o=h,i=r,a=m)}let s=r,[c,l]=[e[i][0]+(e[i+1][0]-e[i][0])*a,e[i][1]+(e[i+1][1]-e[i][1])*a];for(let t=i+1;t<e.length;t++){let[n,r]=e[t],i=Math.hypot(n-c,r-l);if(i>=s){let e=i>0?s/i:0;return[c+(n-c)*e,l+(r-l)*e]}s-=i,[c,l]=[n,r]}return[c,l]}var Ds=new Set,Os=!1;function ks(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length;Ds.size&&Ds.clear();let a=As(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s=0,c=0,l=0;if(r&&(a=Rs(e,t,a,n)),e.length>80*n){s=e[0],c=e[1];let t=s,r=c;for(let a=n;a<i;a+=n){let n=e[a],i=e[a+1];n<s&&(s=n),i<c&&(c=i),n>t&&(t=n),i>r&&(r=i)}l=Math.max(t-s,r-c),l=l===0?0:32767/l}return Ms(a,o,s,c,l),o}function As(e,t,n,r,i){let a=null;if(i===Sc(e,t,n,r)>0)for(let i=t;i<n;i+=r)a=yc(i/r|0,e[i],e[i+1],a);else for(let i=n-r;i>=t;i-=r)a=yc(i/r|0,e[i],e[i+1],a);return a&&fc(a,a.next)&&(bc(a),a=a.next),a}function js(e,t=e){let n=t===e,r=e,i;do i=!1,r!==r.next&&(Ds.size===0||!Ds.has(r))&&(fc(r,r.next)||dc(r.prev,r,r.next)===0)?((n||r===t)&&(t=r.prev),Os=!0,bc(r),r=r.prev,i=!0):(n||r!==t)&&(r=r.next,i=!n);while(i||r!==t);return t}function Ms(e,t,n,r,i){i&&ic(e,n,r,i);let a=e,o=!1;for(;e.prev!==e.next;){let s=e.prev,c=e.next;if(dc(s,e,c)<0&&(i?Ps(e,n,r,i):Ns(e)))t.push(s.i,e.i,c.i),bc(e),e=c,a=c;else if(e=c,e===a){if(Os=!1,e=js(e),Os){a=e;continue}if(!o){e=Fs(e,t),a=e,o=!0;continue}Is(e,t,n,r,i);break}}}function Ns(e){let t=e.prev,n=e,r=e.next,i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=Math.min(i,a,o),d=Math.min(s,c,l),f=Math.max(i,a,o),p=Math.max(s,c,l),m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&(i!==m.x||s!==m.y)&&lc(i,s,a,c,o,l,m.x,m.y)&&dc(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Ps(e,t,n,r){let i=e.prev,a=e,o=e.next,s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=Math.min(s,c,l),m=Math.min(u,d,f),h=Math.max(s,c,l),g=Math.max(u,d,f),_=sc(p,m,t,n,r),v=sc(h,g,t,n,r),y=e.prevZ;for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==o&&(s!==y.x||u!==y.y)&&lc(s,u,c,d,l,f,y.x,y.y)&&dc(y.prev,y,y.next)>=0)return!1;y=y.prevZ}let b=e.nextZ;for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==o&&(s!==b.x||u!==b.y)&&lc(s,u,c,d,l,f,b.x,b.y)&&dc(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function Fs(e,t){let n=e,r=!1;do{let i=n.prev,a=n.next.next;pc(i,n,n.next,a,!1)&&gc(i,a)&&gc(a,i)&&(t.push(i.i,n.i,a.i),bc(n),bc(n.next),n=e=a,r=!0),n=n.next}while(n!==e);return r?js(n):n}function Is(e,t,n,r,i){let a=e;do{let e=a.next.next;for(;e!==a.prev;){if(a.i!==e.i&&uc(a,e)){let o=vc(a,e);a=js(a,a.next),o=js(o,o.next),Ms(a,t,n,r,i),Ms(o,t,n,r,i);return}e=e.next}a=a.next}while(a!==e)}var Ls=!1;function Rs(e,t,n,r){let i=[];for(let n=0,a=t.length;n<a;n++){let o=As(e,t[n]*r,n<a-1?t[n+1]*r:e.length,r,!1);o===o.next&&Ds.add(o),i.push(cc(o))}i.sort(zs),Ks(e.length/r,t.length),qs(n,n),Ls=!0;for(let e=0;e<i.length;e++)n=Bs(i[e],n);return Ls=!1,js(n)}function zs(e,t){return e.x-t.x||e.y-t.y||(e.next.y-e.y)/(e.next.x-e.x)-(t.next.y-t.y)/(t.next.x-t.x)}function Bs(e,t){let n=Zs(e,t);if(!n)return t;let r=vc(n,e),i=r.next;return qs(n,i.next),js(r,r.next),js(n,n.next)}var Vs=16,Hs=new Float64Array,Us=0,Ws=[],Gs=[];function Ks(e,t){let n=Math.ceil((e+2*t)/Vs)+t+2;Hs.length<n*4&&(Hs=new Float64Array(n*4)),Us=0}function qs(e,t){let n=e;do{let e=Us++;Ws[e]=n;let r=n.x,i=n.y,a=n.x,o=n.y,s=0;do{let t=n.next;n.z=e,t.x<r&&(r=t.x),t.x>a&&(a=t.x),t.y<i&&(i=t.y),t.y>o&&(o=t.y),n=t}while(++s<Vs&&n!==t);Gs[e]=n;let c=e*4;Hs[c]=r,Hs[c+1]=i,Hs[c+2]=a,Hs[c+3]=o}while(n!==t)}function Js(e,t){let n=e.z*4;t.x<Hs[n]&&(Hs[n]=t.x),t.y<Hs[n+1]&&(Hs[n+1]=t.y),t.x>Hs[n+2]&&(Hs[n+2]=t.x),t.y>Hs[n+3]&&(Hs[n+3]=t.y)}function Ys(e){let t=Gs[e];for(;t.prev.next!==t;)t=t.next;return Gs[e]=t,t}function Xs(e){let t=Ws[e];for(;t.prev.next!==t;)t=t.next;return Ws[e]=t,t}function Zs(e,t){let n=t,r=e.x,i=e.y,a=-1/0,o;if(fc(e,n))return n;for(let t=0,s=0;t<Us;t++,s+=4){if(i<Hs[s+1]||i>Hs[s+3]||Hs[s]>r||Hs[s+2]<=a)continue;let c=Ys(t);n=Xs(t);do{if(n.prev.next===n){if(fc(e,n.next))return n.next;if(i<=n.y&&i>=n.next.y&&n.next.y!==n.y){let e=n.x+(i-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=r&&e>a&&(a=e,o=n.x<n.next.x?n:n.next,e===r))return o}}n=n.next}while(n!==c)}if(!o)return null;let s=o.x,c=o.y,l=Math.min(i,c),u=Math.max(i,c),d=1/0;for(let t=0,f=0;t<Us;t++,f+=4){if(Hs[f+2]<s||Hs[f]>r||Hs[f+3]<l||Hs[f+1]>u)continue;let p=Ys(t);n=Xs(t);do{if(n.prev.next===n&&r>=n.x&&n.x>=s&&r!==n.x&&lc(i<c?r:a,i,s,c,i<c?a:r,i,n.x,n.y)){let t=Math.abs(i-n.y)/(r-n.x);(gc(n,e)||n.y===i&&n.next.y===i&&n.next.x>r)&&(t<d||t===d&&(n.x>o.x||n.x===o.x&&Qs(o,n)))&&(o=n,d=t)}n=n.next}while(n!==p)}return o}function Qs(e,t){return dc(e.prev,e,t.prev)<0&&dc(t.next,e,e.next)<0}var $s=[],ec=[],tc=new Uint32Array,nc=new Uint32Array,rc=new Uint32Array(256);function ic(e,t,n,r){let i=e,a=0;do i.z=sc(i.x,i.y,t,n,r),$s[a++]=i,i=i.next;while(i!==e);ac(a);let o=null;for(let e=0;e<a;e++){let t=$s[e];t.prevZ=o,o&&(o.nextZ=t),o=t}o.nextZ=null,$s.fill(null,0,a),ec.fill(null,0,a)}function ac(e){if(e<=32)for(let t=1;t<e;t++){let e=$s[t],n=e.z,r=t-1;for(;r>=0&&$s[r].z>n;)$s[r+1]=$s[r],r--;$s[r+1]=e}else{tc.length<e&&(tc=new Uint32Array(e),nc=new Uint32Array(e),ec=Array(e));for(let t=0;t<e;t++)tc[t]=$s[t].z;oc(e,$s,tc,ec,nc,0),oc(e,ec,nc,$s,tc,8),oc(e,$s,tc,ec,nc,16),oc(e,ec,nc,$s,tc,24)}}function oc(e,t,n,r,i,a){rc.fill(0);for(let t=0;t<e;t++)rc[n[t]>>>a&255]++;let o=0;for(let e=0;e<256;e++){let t=rc[e];rc[e]=o,o+=t}for(let o=0;o<e;o++){let e=n[o],s=rc[e>>>a&255]++;r[s]=t[o],i[s]=e}}function sc(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function cc(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function lc(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function uc(e,t){let n=fc(e,t)&&dc(e.prev,e,e.next)>0&&dc(t.prev,t,t.next)>0;return e.next.i!==t.i&&(n||gc(e,t)&&gc(t,e)&&(dc(e.prev,e,t.prev)!==0||dc(e,t.prev,t)!==0))&&!hc(e,t)&&(n||_c(e,t))}function dc(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function fc(e,t){return e.x===t.x&&e.y===t.y}function pc(e,t,n,r,i=!0){let a=dc(e,t,n),o=dc(e,t,r),s=dc(n,r,e),c=dc(n,r,t);return(a>0&&o<0||a<0&&o>0)&&(s>0&&c<0||s<0&&c>0)?!0:i?!!(a===0&&mc(e,n,t)||o===0&&mc(e,r,t)||s===0&&mc(n,e,r)||c===0&&mc(n,t,r)):!1}function mc(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function hc(e,t){let n=Math.min(e.x,t.x),r=Math.max(e.x,t.x),i=Math.min(e.y,t.y),a=Math.max(e.y,t.y),o=e;do{let s=o.next;if(o.x>r&&s.x>r||o.x<n&&s.x<n||o.y>a&&s.y>a||o.y<i&&s.y<i)o=s;else{if(o.i!==e.i&&s.i!==e.i&&o.i!==t.i&&s.i!==t.i&&pc(o,s,e,t))return!0;o=s}}while(o!==e);return!1}function gc(e,t){return dc(e.prev,e,e.next)<0?dc(e,t,e.next)>=0&&dc(e,e.prev,t)>=0:dc(e,t,e.prev)<0||dc(e,e.next,t)<0}function _c(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do{let e=n.next;n.y>a!=e.y>a&&i<(e.x-n.x)*(a-n.y)/(e.y-n.y)+n.x&&(r=!r),n=e}while(n!==e);return r}function vc(e,t){let n=xc(e.i,e.x,e.y),r=xc(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function yc(e,t,n,r){let i=xc(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function bc(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ),Ls&&Js(e.prev,e.next)}function xc(e,t,n){return{i:e,x:t,y:n,prev:null,next:null,z:0,prevZ:null,nextZ:null}}function Sc(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var Cc=new Map;function X(e,t=.35,n=0){let r=`${e}|${t}|${n}`,i=Cc.get(r);if(!i){let a=new z(e);i={r:a.r,g:a.g,b:a.b,glow:n,shine:t},Cc.set(r,i)}return i}var wc=X(`#56697f`,1),Tc=X(`#141518`,0),Ec=X(`#2a2d32`,.2),Dc=X(`#17181a`,0),Oc=X(`#c3c8ce`,.6),kc=X(`#6f757d`,.5),Ac=X(`#fff6c8`,.5,1),jc=X(`#c01818`,.5,1),Mc=X(`#d9dde2`,.8),Nc=X(`#1b1d21`,.3),Pc=X(`#ecebe4`,.3),Fc=X(`#16181b`,.6),Ic=.12;function Lc(e,t){return{r:e.r*t,g:e.g*t,b:e.b*t,glow:0,shine:e.shine}}var Rc=class{pos=[];col=[];srf=[];tri(e,t,n,r){this.pos.push(...e,...t,...n);for(let e=0;e<3;e++)this.col.push(r.r,r.g,r.b),this.srf.push(r.glow,r.shine)}quad(e,t,n,r,i){this.tri(e,t,n,i),this.tri(e,n,r,i)}get triangles(){return this.pos.length/9}geometry(){let e=new ve;return e.setAttribute(`position`,new d(this.pos,3)),e.setAttribute(`color`,new d(this.col,3)),e.setAttribute(`aSurf`,new d(this.srf,2)),e.computeVertexNormals(),e.computeBoundingSphere(),e}},zc=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t/2};function Bc(e,t){let n=e.length;return e.map((r,i)=>{let a=e[(i+n-1)%n],o=e[(i+1)%n],s=Math.hypot(r[0]-a[0],r[1]-a[1])||1,c=Math.hypot(o[0]-r[0],o[1]-r[1])||1,l=-(r[1]-a[1])/s,u=(r[0]-a[0])/s,d=-(o[1]-r[1])/c,f=(o[0]-r[0])/c,p=l+d,m=u+f,h=Math.hypot(p,m);h<1e-6?(p=l,m=u):(p/=h,m/=h);let g=t/Math.max(.35,p*l+m*u);return[r[0]+p*g,r[1]+m*g]})}function Z(e,t,n,r,i,a=0,o=0,s=[]){let c=t,l=Array.isArray(n)?n:t.map(()=>n),u=typeof i==`function`?null:Array.isArray(i)?i:t.map(()=>i);if(zc(c)<0){let e=c.length,t=l;c=[...c].reverse(),u&&=[...u].reverse(),l=c.map((n,r)=>t[(2*e-2-r)%e])}let d=s.map(()=>[]);if(s.length){let e=[],t=[],n=[];for(let r=0;r<c.length;r++){let i=c[r],a=c[(r+1)%c.length];if(s.forEach((t,n)=>Math.abs(i[0]-t)<1e-9&&d[n].push(e.length)),e.push(i),t.push(l[r]),u&&n.push(u[r]),i[0]===a[0])continue;let o=s.map((e,t)=>[t,(e-i[0])/(a[0]-i[0])]).filter(([,e])=>e>1e-9&&e<1-1e-9).sort((e,t)=>e[1]-t[1]);for(let[s,f]of o)d[s].push(e.length),e.push([i[0]+f*(a[0]-i[0]),i[1]+f*(a[1]-i[1])]),t.push(l[r]),u&&n.push(u[r]+f*(u[(r+1)%c.length]-u[r]))}c=e,l=t,u&&=n}let f=c.length,p=a>0?Bc(c,a):c,m=u??p.map(([e,t])=>i(e,t)),h=(e,t)=>[c[e][0],c[e][1],o+t*(m[e]-a)],g=(e,t)=>[p[e][0],p[e][1],o+t*m[e]];for(let t=0;t<f;t++){let n=(t+1)%f;e.quad(h(t,1),h(t,-1),h(n,-1),h(n,1),l[t]),a>0&&(e.quad(h(t,1),h(n,1),g(n,1),g(t,1),l[t]),e.quad(h(t,-1),g(t,-1),g(n,-1),h(n,-1),l[t]))}let _=[Array.from({length:f},(e,t)=>t)];for(let[e,t]of d.filter(e=>e.length===2)){let n=_.findIndex(n=>n.includes(e)&&n.includes(t));if(n<0)continue;let r=_[n],i=r.indexOf(e),a=[...r.slice(i),...r.slice(0,i)],o=a.indexOf(t),s=[a.slice(0,o+1),[...a.slice(o),a[0]]];s.every(e=>Vc(e.map(e=>p[e])))&&_.splice(n,1,...s)}for(let t of _){let n=ks(t.flatMap(e=>p[e]));for(let i=0;i<n.length;i+=3){let a=t[n[i]],o=t[n[i+1]],s=t[n[i+2]];(p[o][0]-p[a][0])*(p[s][1]-p[a][1])-(p[o][1]-p[a][1])*(p[s][0]-p[a][0])<0&&([o,s]=[s,o]),e.tri(g(a,1),g(o,1),g(s,1),r),e.tri(g(a,-1),g(s,-1),g(o,-1),r)}}}function Vc(e){let t=e.length,n=(e,t,n)=>(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0]);for(let r=0;r<t;r++){let i=e[r],a=e[(r+1)%t];for(let o=r+2;o<t;o++){if((o+1)%t===r)continue;let s=e[o],c=e[(o+1)%t];if(n(i,a,s)*n(i,a,c)<0&&n(s,c,i)*n(s,c,a)<0)return!1}}return zc(e)>0}function Q(e,t,n,r,i,a,o,s,c=0){Z(e,[[t,r],[n,r],[n,i],[t,i]],s,s,(o-a)/2,c,(a+o)/2)}function Hc(e,t,n,r,i,a,o,s){Q(e,t,n,r,i,a,o,s),Q(e,t,n,r,i,-o,-a,s)}function Uc(e,t,n,r,i){let a=[...t].sort((e,t)=>e[0]-t[0]),o=a.map(([e,t])=>[e,t-.04]),s=[...a].reverse().map(([e,t])=>[e,t+.012]);Z(e,[...o,...s],i,i,(r-n)/2,0,(n+r)/2)}function Wc(e,t,n,r,i,a,o=12){let s=e=>Array.from({length:o},(r,i)=>[t+e*Math.cos((i+.5)*2*Math.PI/o),n+e*Math.sin((i+.5)*2*Math.PI/o)]),c=s(r),l=s(r*.64),u=s(r*.3),d=Math.max(i,a),f=Math.min(i,a),p=(e,t)=>[e[0],e[1],t];for(let t=0;t<o;t++){let n=(t+1)%o;e.quad(p(c[t],d),p(c[t],f),p(c[n],f),p(c[n],d),Dc)}let m=(r,i,a)=>{let s=[t,n,r];for(let t=0;t<o;t++){let n=(t+1)%o;a?i?(e.quad(p(c[t],r),p(c[n],r),p(l[n],r),p(l[t],r),Dc),e.quad(p(l[t],r),p(l[n],r),p(u[n],r),p(u[t],r),Oc),e.tri(s,p(u[t],r),p(u[n],r),kc)):(e.quad(p(c[t],r),p(l[t],r),p(l[n],r),p(c[n],r),Dc),e.quad(p(l[t],r),p(u[t],r),p(u[n],r),p(l[n],r),Oc),e.tri(s,p(u[n],r),p(u[t],r),kc)):i?e.tri(s,p(c[t],r),p(c[n],r),Dc):e.tri(s,p(c[n],r),p(c[t],r),Dc)}};m(d,!0,a===d),m(f,!1,a===f)}function Gc(e,t,n,r,i=.22,a=.025,o=12){let s=r/2-a;for(let r of t)Wc(e,r,n,n,s-i,s,o),Wc(e,r,n,n,-s+i,-s,o)}var Kc=class{pts=[];edges=[];to(e,t,n){return this.pts.push([e,t]),this.edges.push(n),this}arch(e,t,n,r=.05,i=7){let a=t+r,o=Math.asin(Math.max(-1,Math.min(1,(n-t)/a)));for(let n=0;n<=i;n++){let r=Math.PI-o-(Math.PI-2*o)*n/i;this.to(e+a*Math.cos(r),t+a*Math.sin(r),Tc)}return this}};function qc(e,t,n,r,i,a=.09,o=n/2,s=[.22,.17],c=.035){let l=t/2,u=r.clear,d=[[-l+.12,r.tail],[-l+r.boot,r.belt],[l-r.bonnet,r.belt],[l-.12,r.nose]],f=e=>{for(let t=1;t<d.length;t++){let[n,r]=d[t-1],[i,a]=d[t];if(e<=i)return r+(a-r)*(Math.max(e,n)-n)/Math.max(1e-6,i-n)}return d[d.length-1][1]},p=e=>Math.max(.01,Math.min(.035,f(e)-2*a-.04-2*r.r)),m=new Kc().to(-l+.14,u,Tc);m.arch(-l+r.rear,r.r,u,p(-l+r.rear)).arch(l-r.front,r.r,u,p(l-r.front)),m.to(l-.14,u,Ec).to(l,u+.16,i).to(l,u+.3,i).to(l,r.nose-.12,i).to(l-.12,r.nose,i).to(l-r.bonnet,r.belt,i).to(-l+r.boot,r.belt,i).to(-l+.12,r.tail,i).to(-l,r.tail-.12,i).to(-l,u+.3,i).to(-l,u+.16,Ec);let h=m.pts[16][0]+Math.min(.2,(l-.14-m.pts[16][0])/2),g=m.pts[1][0]-Math.min(.2,(m.pts[1][0]+l-.14)/2),_=Math.max(.1,r.belt-u),v=(e,t)=>o-c*(1-(t-u)/_)-(e>h?s[0]*Math.min(1,(e-h)/(l-h)):e<g?s[1]*Math.min(1,(g-e)/(g+l)):0),y=[...s[0]>0?[h]:[],...s[1]>0?[g]:[]];return Z(e,m.pts,m.edges,i,v,a,0,y),v}function Jc(e,t){let n=e/2,r=t.belt-.02,i=n-t.bonnet,a=-n+t.boot,o=[[i-t.screen,t.roof]];return t.bow&&o.push([(i-t.screen+a+t.back)/2,t.roof+t.bow]),o.push([a+t.back,t.roof]),[[a,r],[i,r],...o]}function Yc(e,t,n,r,i,a=i,o=.06){let s=Jc(t,r),c=s.length,l=s.map((e,t)=>t===0?Tc:t===1||t===c-1?wc:a),u=r.belt-.02,d=n/2*r.tuck[0],f=n/2*r.tuck[1],p=e=>d+(f-d)*(e-u)/Math.max(.01,r.roof-u);Z(e,s,l,i,s.map(([,e])=>p(e)),o);let m=Bc(s,o+.035),h=Math.min(...m.map(e=>e[0])),g=Math.max(...m.map(e=>e[0])),_=e=>d+(f-d)*(e-u-o)/Math.max(.01,r.roof-u-2*o)+.007,v=Bc(s,o+.012);Z(e,v,Fc,Fc,v.map(([,e])=>_(e)-.003));let y=[h];for(let t=0;t<=r.pillars;t++){let n=h+(g-h)*t/(r.pillars+1)+(t?.045:0),i=h+(g-h)*(t+1)/(r.pillars+1)-(t<r.pillars?.045:0),a=Xc(m,n,i);a.length>=3&&Math.abs(zc(a))>.01&&Z(e,a,wc,wc,a.map(([,e])=>_(e))),t<r.pillars&&y.push(i+.045)}return y.push(g),y}function Xc(e,t,n){let r=(e,t,n)=>{let r=[];for(let i=0;i<e.length;i++){let a=e[i],o=e[(i+1)%e.length],s=n?a[0]<=t:a[0]>=t,c=n?o[0]<=t:o[0]>=t;if(s&&r.push(a),s!==c){let e=(t-a[0])/(o[0]-a[0]);r.push([t,a[1]+e*(o[1]-a[1])])}}return r};return r(r(e,t,!1),n,!0)}function Zc(e,t,n,r,i,a=.2){let o=t/2,s=n.clear,c=.012,l=(t,n,r,i,a)=>{let s=t*o,l=[[s+t*c,n-.15],[s+t*c,n-.12+c*.41],[s-t*(.065-c*.41),n-.055+c],[s-t*.1,n-.055+c],[s-t*.1,n-.15]];Z(e,l,a,a,(i-r)/2,0,(r+i)/2),Z(e,l,a,a,(i-r)/2,0,-(r+i)/2)},u=r(o-i,n.nose-.14)-i-.012,d=r(-o+i,n.tail-.14)-i-.012;l(1,n.nose,u-.38,u,Ac),l(-1,n.tail,d-.42,d,jc);let f=Math.max(s+.36,n.nose-.3),p=u-.4;Z(e,[[o+c,f],[o+c,n.nose-.12+c*.41],[o-.05,n.nose-.07+c],[o-.05,f]],Nc,Nc,p),Q(e,o-.04,o+.016,s+a,s+a+.11,-.26,.26,Pc),Q(e,-o-.016,-o+.04,s+.36,s+.47,-.26,.26,Pc)}function Qc(e,t,n,r,i,a,o){let s=t/2,c=Lc(a,.42),l=n.clear+i+.02,u=n.belt-i-.005,d=Math.min(s-n.bonnet-.03,s-n.front-n.r-.12),f=-s+n.rear+n.r+.12,p=o.slice(1,-1),m=[d];p.length&&m.push(p[p.length-1]),m.push(Math.max(p.length>1?p[p.length-2]:o[0]+(p.length?.05:.25),f));for(let[t,n]of m.entries())m.slice(0,t).some(e=>Math.abs(e-n)<.25)||Z(e,[[n-.011,l],[n+.011,l],[n+.011,u],[n-.011,u]],c,c,(e,t)=>r(e,t)+.004)}function $c(e,t,n,r,i){let a=t/2-r.bonnet,o=n/2*r.tuck[0];Hc(e,a-.2,a-.07,r.belt+.05,r.belt+.16,o-.05,n/2+.1,i)}var el=[`hatch`,`estate`,`suv`,`pickup`,`kei`,`scooter`,`taxi`,`taxi2`,`cab`,`boxvan`,`ambulance`,`fire`],tl=e=>typeof e==`string`&&el.includes(e),nl=e=>e===`boxvan`||e===`ambulance`||e===`fire`?`van`:`sedan`;function rl(e,t=!1){let n=.26,r=n+e.body;return{clear:n,belt:r,nose:r-.19,tail:r-.04,roof:r+.46,bonnet:t?1.15:.26*e.len,screen:.72,boot:t?.95:.2*e.len,back:.56,r:.31,front:.84,rear:.88,tuck:[.9,.74],pillars:t?2:1,bow:.02}}function il(e,t=!1){let n=.2,r=n+e.body,i=(t?.38:.34)*e.len,a=t?.5:.32,o=t?.72:.78,s=t?.8:.75;return{clear:n,belt:r,nose:r-.06,tail:r+.02,roof:r+(t?.42:.38),bonnet:i,screen:o,boot:a,back:e.len-i-a-o-s,r:.3,front:.92,rear:.86,tuck:[.88,.7],pillars:0,bow:.015}}function al(e,t){let n=rl(t),r=t.len,i=n.clear+t.body;switch(e){case`hatch`:return{...n,belt:i,nose:i-.18,tail:i-.02,roof:i+.5,bonnet:.25*r,screen:.66,boot:.3,back:.36};case`estate`:return{...n,belt:i,nose:i-.18,tail:i-.02,roof:i+.48,bonnet:.24*r,screen:.66,boot:.3,back:.2,pillars:2};case`suv`:{let e=.34,i=e+t.body;return{...n,clear:e,belt:i,nose:i-.08,tail:i-.02,roof:i+.52,bonnet:.24*r,screen:.62,boot:.3,back:.22,r:.37,front:.9,rear:.95,tuck:[.93,.84],pillars:2,bow:0}}case`kei`:{let e=.22,r=e+t.body;return{...n,clear:e,belt:r,nose:r-.12,tail:r-.02,roof:r+.72,bonnet:.5,screen:.48,boot:.28,back:.1,r:.26,front:.66,rear:.64,tuck:[.96,.9],pillars:1,bow:.01}}case`cab`:return{...n,belt:i,nose:i-.1,tail:i-.06,roof:i+.62,bonnet:1.05,screen:.42,boot:.5,back:.38,r:.33,tuck:[.9,.78],pillars:1,bow:.05};case`pickup`:{let e=.38,i=e+t.body*.9,a=1.4;return{...n,clear:e,belt:i,nose:i-.06,tail:i,roof:i+.6,bonnet:a,screen:.6,boot:r-a-1.9,back:.08,r:.39,front:1,rear:1.2,tuck:[.94,.86],pillars:1,bow:0}}default:return n}}function ol(e,t,n,r){let i=X(n,.45),a=r.len,o=a/2,s=r.wid,c=t===`taxi`||t===`taxi2`?rl(r):al(t,r),l=t===`kei`?.09:Ic,u=qc(e,a,s,c,i,l,s/2,t===`pickup`?[.16,.05]:t===`kei`?[.1,.08]:void 0);Gc(e,[o-c.front,-o+c.rear],c.r,s,t===`suv`||t===`pickup`?.26:.22),Zc(e,a,c,u,l);let d=t===`taxi2`?X(`#ece0b4`,.45):i;Qc(e,a,c,u,l,i,Yc(e,a,s,c,d)),$c(e,a,s,c,d);let f=(o-c.bonnet-c.screen+(-o+c.boot+c.back))/2,p=c.roof+(c.bow??0);return(t===`taxi`||t===`taxi2`||t===`cab`)&&(Q(e,f-.16,f+.16,p-.03,p+.15,-.36,.36,X(`#ffe9a0`,.4,.55),.02),p+=.15),t===`suv`&&Hc(e,-o+c.boot+c.back+.05,o-c.bonnet-c.screen-.05,c.roof-.02,c.roof+.06,s/2*c.tuck[1]-.12,s/2*c.tuck[1]-.04,Ec),t===`pickup`&&Q(e,-o+.1,-o+c.boot-.1,c.belt-.42,c.belt+.012,-s/2+.17,s/2-.17,X(`#2b2f36`,.1)),gl(e,p)}function sl(e,t,n,r){let i=r.len,a=r.wid,o=i/2,s=t===`fire`,c=s?.48:.4,l=s?.48:.42,u=o-(s?2.4:1.75),d=s?2.6:2.25,f=o-(s?1.25:.95),p=s?[-o+2.2,-o+1]:[-o+1.25],m=X(n,.45),h=m,g=t===`boxvan`?X(`#f2f2ee`,.35):m,_=s?1.15:1,v=new Kc().to(-o+.3,l,Tc);for(let e of[...p].sort((e,t)=>e-t))v.arch(e,c,l,.06);v.to(u+.02,l,m).to(u+.02,_,m).to(-o+.3,_,m),Z(e,v.pts,v.edges,m,a/2-.04,.05);let y=new Kc().to(u,l,Tc);y.arch(f,c,l,.06),y.to(o-.1,l,Ec).to(o,l+.22,h).to(o,1.25,wc).to(o-.3,d-.1,h).to(o-.44,d,h).to(u,d,h),Z(e,y.pts,y.edges,h,a/2,.1);let b=e=>o-.3*(e-1.25)/(d-.1-1.25)-.12,x=1.4,S=d-.22;for(let[t,n]of s?[[u+.2,o-1.25],[o-1.15,9]]:[[u+.25,9]])Z(e,Xc([[u,x],[b(x),x],[b(S),S],[u,S]],t,n),wc,wc,a/2+.008);let C=s?2.75:3;if(Q(e,-o,u-.06,_-.05,C,-a/2+.02,a/2-.02,g,.08),t===`ambulance`){let t=X(`#c8262e`,.45);Q(e,-o-.006,o+.006,1.25,1.5,-a/2-.006,a/2+.006,t),Q(e,-o+.3,-o+.6,C-.02,C+.12,-a/2+.15,a/2-.15,X(`#2a6bff`,.6))}if(s){let t=X(`#b8bcc2`,.5);for(let[n,r]of[[-o+.25,-o+1.75],[-o+1.85,u-.25]])Hc(e,n,r,_+.15,C-.2,a/2-.02,a/2+.006,t);let n=X(`#d0d4d9`,.7),r=-o+.3,i=o-.7;Hc(e,r,i,C+.12,C+.22,.38,.46,n);for(let t=r+.2;t<i-.1;t+=.55)Q(e,t,t+.05,C+.13,C+.2,-.38,.38,n);Hc(e,-.6,-.4,C-.01,C+.13,.35,.5,Ec),Hc(e,i-1,i-.8,C-.01,C+.13,.35,.5,Ec)}return t!==`boxvan`&&Q(e,o-.9,o-.6,d-.02,d+.12,-a/2+.2,a/2-.2,X(`#2a6bff`,.6)),Gc(e,[f,...p],c,a,.3,.05),Hc(e,o-.12,o+.012,l+.3,l+.46,a/2-.5,a/2-.14,Ac),Hc(e,-o-.012,-o+.1,_-.02,_+.2,a/2-.32,a/2-.08,jc),Hc(e,o-1.2,o-1.05,d-.55,d-.25,a/2-.02,a/2+.16,Ec),cl(e,o,a,l,-o),gl(e,C+(s?.22:0))}function cl(e,t,n,r,i){Q(e,t-.12,t+.05,r+.02,r+.24,-n/2+.05,n/2-.05,Ec,.03),Q(e,t+.03,t+.066,r+.07,r+.18,-.26,.26,Pc),Q(e,t-.04,t+.01,r+.3,r+.62,-n/2+.56,n/2-.56,Nc),Q(e,i-.03,i+.35,r+.04,r+.22,-n/2+.1,n/2-.1,Ec,.03),Q(e,i-.046,i-.01,r+.07,r+.18,-.26,.26,Pc)}function ll(e,t,n){let r=X(t,.45),i=n.len/2,a=.26;for(let t of[i-.3,-i+.32])Wc(e,t,a,a,-.055,.055,10);Z(e,[[-i+.12,.34],[-.05,.3],[-.05,.42],[-.2,.72],[-i+.05,.75],[-i,.55]],r,r,.19,.05),Q(e,-.1,i-.45,.28,.38,-.17,.17,r),Z(e,[[i-.5,.3],[i-.38,.3],[i-.24,1.02],[i-.36,1.02]],r,r,.21,.03),Q(e,i-.34,i-.26,1,1.05,-.36,.36,Ec),Q(e,i-.26,i-.2,.82,.94,-.08,.08,Ac),Q(e,-i-.01,-i+.04,.6,.7,-.08,.08,jc),Q(e,-i+.18,-.25,.75,.82,-.15,.15,X(`#1c1d20`,.2));let o=X([`#2b3a55`,`#3b3b3b`,`#6b2f2a`,`#2f4a3a`][Math.abs(Math.round(t.charCodeAt(2)+t.charCodeAt(4)))%4],.2),s=X(`#23262c`,.1);Q(e,-.5,.05,.78,.94,-.21,.21,s),Hc(e,0,.14,.4,.9,.1,.2,s),Z(e,[[-.55,.88],[-.25,.88],[-.08,1.42],[-.36,1.46]],o,o,.22,.06),Z(e,[[-.2,1.3],[-.12,1.38],[i-.3,1.06],[i-.36,.99]],o,o,.3);let c=[];for(let e=0;e<8;e++)c.push([-.2+.16*Math.cos(e*Math.PI/4),1.62+.16*Math.sin(e*Math.PI/4)]);return Z(e,c,r,r,.15,.05),gl(e,1.78)}function ul(e,t,n,r){let i=new Rc,a=X(n,.45),o=r.len,s=o/2,c=r.wid;if(e===`train`&&t===`funicular`)return hl(i,r);if(e===`bus`||e===`tram`||e===`train`)return ml(i,e,t===`painted`?n:null,r);if(t===`scooter`)return ll(i,n,r);if(t===`boxvan`||t===`ambulance`||t===`fire`)return sl(i,t,n,r);if(tl(t))return ol(i,t,n,r);if(t===`truck`)return pl(i,r,a);if(t===`round`)return fl(i,r,a);if(e===`van`){let e=.3,t=.95,n=e+r.body+.3,l={clear:e,belt:t,nose:.83,tail:t,roof:n,bonnet:.55,screen:.62,boot:.2,back:0,r:.34,front:.9,rear:1,tuck:[.985,.95],pillars:0},u=qc(i,o,c,l,a,.1,c/2,[.16,0]),d=.9299999999999999,f=s-l.bonnet,p=f-l.screen,m=[[-s,d],[f,d],[p+.08,n-.14],[p-.1,n],[-s+.06,n],[-s,n-.08]],h=c/2*l.tuck[0],g=c/2*l.tuck[1],_=e=>h+(g-h)*(e-d)/(n-d);Z(i,m,[Tc,wc,a,a,a,a],a,m.map(([,e])=>_(e)),.08);let v=1.0899999999999999,y=n-.24,b=e=>f+(p-f)*(e-d)/(n-d)-.1,x=[[s-1.75,v],[b(v),v],[b(y),y],[s-1.75,y]];return Z(i,x,wc,wc,x.map(([,e])=>_(e)+.008)),Gc(i,[s-l.front,-s+l.rear],l.r,c),Zc(i,o,l,u,.1),Qc(i,o,l,u,.1,a,[s-2.05,s-l.bonnet]),$c(i,o,c,{...l,belt:1.15},a),gl(i,n)}if(e===`sport`||t===`coupe`||t===`roadster`){let e=il(r,t===`coupe`),n=qc(i,o,c,e,a,.06);Gc(i,[s-e.front,-s+e.rear],e.r,c),Zc(i,o,e,n,.06);let l=[[s-.12,e.nose],[s-e.bonnet,e.belt]],u=[[-s+e.boot,e.belt],[-s+.12,e.tail]];if(t===`roadster`){dl(i,o,c,e,.3),Qc(i,o,e,n,.06,a,[-s+e.boot+.55,s-e.bonnet]),Q(i,-s+e.boot+.55,s-e.bonnet-.05,e.belt-.05,e.belt+.012,-c*.36,c*.36,X(`#2b2f36`,.1));let t=s-e.bonnet-1.05;return Hc(i,t-.05,t+.05,e.belt,e.belt+.36,c*.3,c*.36,Mc),Q(i,t-.05,t+.05,e.belt+.3,e.belt+.38,-c*.36,c*.36,Mc),Uc(i,[l[0],[s-.7,e.nose+.58/(e.bonnet-.12)*(e.belt-e.nose)]],-c*.42,c*.42,X(`#17181a`,.3)),gl(i,e.belt+.3)}if(t===`coupe`){let t=X(`#efe6c8`,.45);Qc(i,o,e,n,.06,a,Yc(i,o,c,e,a,t));for(let e of[-.36,.2])Uc(i,l,e,e+.16,t),Uc(i,u,e,e+.16,t)}else{Qc(i,o,e,n,.06,a,Yc(i,o,c,e,a));let t=X(`#f5f5f0`,.45);Uc(i,l,-.16,.16,t),Uc(i,u,-.16,.16,t),Uc(i,Jc(o,e).slice(2),-.16,.16,t)}return $c(i,o,c,e,a),gl(i,e.roof)}let l=rl(r,t===`limo`),u=e===`police`?X(`#f2f2ee`,.45):a,d=t===`convertible`,f=qc(i,o,c,l,u,Ic,c/2,d?[.08,.08]:void 0);if(Gc(i,[s-l.front,-s+l.rear],l.r,c),Zc(i,o,l,f,Ic,d?.31:.2),t===`convertible`){dl(i,o,c,l,.42);let e=s-l.bonnet;Qc(i,o,l,f,Ic,a,[-s+l.boot+.05,e]),Q(i,-s+l.boot+.05,e-.04,l.belt-.05,l.belt+.012,-c*.42,c*.42,X(`#2b2f36`,.1));let t=X(`#7a2f24`,.3);for(let n of[-.72,.12])Q(i,e-1.1,e-.45,l.belt,l.belt+.22,n,n+.6,t),Q(i,e-1.2,e-1.04,l.belt,l.belt+.55,n,n+.6,t);return Q(i,-s+l.boot-.1,-s+l.boot+.5,l.belt-.02,l.belt+.18,-c*.42,c*.42,X(`#3a2a22`,.2)),Q(i,s-.03,s+.05,l.clear+.14,l.clear+.3,-c/2+.16,c/2-.16,Mc),Q(i,-s-.05,-s+.03,l.clear+.14,l.clear+.3,-c/2+.16,c/2-.16,Mc),gl(i,l.belt+.42)}Qc(i,o,l,f,Ic,u,Yc(i,o,c,l,u)),$c(i,o,c,l,u);let p=(s-l.bonnet-l.screen+(-s+l.boot+l.back))/2;if(e===`police`){let e=X(`#1d3f8f`,.45),t=l.clear+.16,n=l.belt-.13;return Z(i,[[-.75,t],[.85,t],[.85,n],[-.75,n]],e,e,(e,t)=>f(e,t)+.0015),Q(i,p-.2,p+.2,l.roof-.02,l.roof+.04,-.7,.7,Ec),{...gl(i,l.roof+.15),bar:[p,l.roof+.1,.33]}}return t===`limo`&&Z(i,[[-s+.5,l.belt-.16],[s-.46,l.belt-.16],[s-.46,l.belt-.12],[-s+.5,l.belt-.12]],Mc,Mc,(e,t)=>f(e,t)+.003),gl(i,l.roof+(l.bow??0))}function dl(e,t,n,r,i){let a=t/2-r.bonnet,o=i*.75;Z(e,[[a-.03,r.belt-.03],[a+.03,r.belt-.03],[a-o+.03,r.belt+i],[a-o-.03,r.belt+i]],wc,wc,n*.43)}function fl(e,t,n){let r=t.len,i=t.wid,a=r/2,o=.3,s=o+t.body*.85,c=.3,l=.68,u=.7,d=new Kc().to(-a+.2,o,Tc);d.arch(-a+u,c,o,.06).arch(a-l,c,o,.06),d.to(a-.1,o,Ec).to(a,.5,n).to(a-.04,.72,n).to(a-.3,s-.12,n).to(a-.85,s,n).to(-a+.8,s,n).to(-a+.3,s-.22,n).to(-a+.04,.6599999999999999,n).to(-a,.45999999999999996,Ec);let f=i/2-.12;Z(e,d.pts,d.edges,n,f,.09);let p=a-.85,m=-a+.8,h=.55,g=[];for(let e=0;e<=8;e++){let t=Math.PI*e/8;g.push([(p+m)/2+(p-m)/2*Math.cos(t),s-.02+h*Math.sin(t)])}let _=[[m,s-.02],...g.slice(0,-1)],v=_.map((e,t)=>t===0?Tc:t<=2||t===_.length-1?wc:n),y=f*.92,b=f*.7,x=e=>y+(b-y)*(e-s)/h;Z(e,_,v,n,_.map(([,e])=>x(e)),.06);let S=Bc(_,.1),C=(Math.min(...S.map(e=>e[0]))+Math.max(...S.map(e=>e[0])))/2;for(let[t,n]of[[-9,C-.04],[C+.04,9]]){let r=Xc(S,t,n);r.length>=3&&Z(e,r,wc,wc,r.map(([,e])=>x(e)+.025))}let w=X(`#efe6c8`,.45);for(let t of[a-l,-a+u]){let n=[],r=.38;for(let e=0;e<=6;e++){let i=Math.PI*e/6;n.push([t+r*Math.cos(i),c+r*Math.sin(i)])}for(let e=6;e>=0;e--){let r=Math.PI*e/6;n.push([t+.48*Math.cos(r),c+.48*Math.sin(r)])}Z(e,n,w,w,i/2,.03)}return Hc(e,-a+u+.4,a-l-.4,.27999999999999997,.36,f-.05,i/2-.02,Ec),Gc(e,[a-l,-a+u],c,i,.2,.07),Hc(e,a-.14,a+.012,.6,.74,i/2-.42,i/2-.16,Ac),Hc(e,-a-.012,-a+.12,.6,.72,i/2-.4,i/2-.18,jc),gl(e,s+h)}function pl(e,t,n){let r=t.len,i=t.wid,a=r/2,o=.47,s=.5,c=a-1.75,l=a-1,u=-a+1.75,d=new Kc().to(-a+.6,s,Tc);d.arch(u,o,s,.06),d.to(c+.02,s,n).to(c+.02,1.25,n).to(-a+.6,1.25,n),Z(e,d.pts,d.edges,n,i/2-.02,.06);let f=X(`#f2f2ee`,.45),p=2.42,m=new Kc().to(c,s,Tc);m.arch(l,o,s,.06),m.to(a-.1,s,Ec).to(a,.72,f).to(a,1.35,wc).to(a-.22,2.32,f).to(a-.36,p,f).to(c,p,f),Z(e,m.pts,m.edges,f,i/2,.1);let h=e=>a-.22*(e-1.35)/(2.32-1.35)-.12;return Z(e,[[c+.3,1.5],[h(1.5),1.5],[h(2.18),2.18],[c+.3,2.18]],wc,wc,i/2+.008),Q(e,-a+.75,c-.08,1.22,2.7,-i/2+.06,i/2-.06,X(`#8d949c`,.4),.22),Z(e,[[-a,.78],[-a+.82,.78],[-a+.82,2.5],[-a+.3,2.36],[-a,1.6]],X(`#5c626a`,.3),X(`#5c626a`,.3),i/2-.03,.06),Gc(e,[l,u],o,i,.3,.05),cl(e,a,i,s,-a),Hc(e,a-.12,a+.012,.8200000000000001,.98,i/2-.5,i/2-.14,Ac),Hc(e,-a-.012,-a+.1,.9,1.06,i/2-.3,i/2-.06,jc),Hc(e,a-1.2,a-1.05,1.8699999999999999,2.17,i/2-.02,i/2+.16,Ec),gl(e,2.7)}function ml(e,t,n,r){let i=r.len,a=r.wid,o=i/2,s=X(t===`bus`?n??`#e8b923`:t===`train`?`#2f5d8a`:`#e9e6df`,.45),c=X(t===`bus`?`#20242b`:t===`train`?`#e9e6df`:`#c8362e`,.45);if(t===`bus`){let t=.36,n=t+r.body,i=.5,l=new Kc().to(-o+.12,t,Tc);return l.arch(-o+3,i,t,.06).arch(o-2.5,i,t,.06),l.to(o-.12,t,Ec).to(o,.56,Ec).to(o,n-.35,s).to(o-.12,n-.08,s).to(o-.45,n,s).to(-o+.3,n,s).to(-o,n-.25,s).to(-o,.56,Ec),Z(e,l.pts,l.edges,s,a/2,.12),Q(e,-o-.01,o+.01,1.26,n-.4,-a/2-.01,a/2+.01,wc),Q(e,-o-.006,o+.006,.78,.98,-a/2-.006,a/2+.006,c),Q(e,-o+.6,o-.6,n-.02,n+.08,-a/2+.55,a/2-.55,X(`#f4f2ec`,.3)),Gc(e,[o-2.5,-o+3],i,a,.3,.06),Hc(e,o-.06,o+.012,.6599999999999999,.8200000000000001,a/2-.55,a/2-.15,Ac),Hc(e,-o-.012,-o+.06,.9,1.1,a/2-.5,a/2-.15,jc),gl(e,n+.08)}let l=t===`train`?.45:.32,u=l+r.body,d=X(`#3a3d44`,.2),f=t===`train`?1.3:.35,p=t===`tram`?[[.38,o,!1,!0],[-o,-.38,!0,!1]]:[[-o,o,!1,!0]];for(let[t,n,r,i]of p){let o=new Kc().to(t+(r?.45:0),l,Tc);i?o.to(n-.45,l,s).to(n,l+.55,s).to(n,l+1,wc).to(n-f,u-.25,s).to(n-f-.2,u,s):o.to(n,l,s).to(n,u,s),r?o.to(t+f+.2,u,s).to(t+f,u-.25,wc).to(t,l+1,s).to(t,l+.55,s):o.to(t,u,s),Z(e,o.pts,o.edges,s,a/2,.12),Q(e,r?t+f+.25:t+.05,i?n-f-.25:n-.05,l+1,u-.6,-a/2-.01,a/2+.01,wc),Q(e,t+(r?.5:0),n-(i?.5:0),l+.5,l+.72,-a/2-.006,a/2+.006,c)}t===`tram`&&Q(e,-.4,.4,l+.06,u-.06,-a/2+.08,a/2-.08,d);let m=t===`tram`?[o-2.4,0,-o+2.4]:[o-3.6,-o+3.6],h=t===`train`?.42:.32;for(let t of m)Q(e,t-1.1,t+1.1,h*.6,l+.02,-a/2+.45,a/2-.45,Tc),Gc(e,[t-.7,t+.7],h,a,.16,.32,10);let g=t===`tram`?o*.5:o*.25;return Q(e,g-.45,g+.45,u,u+.12,-.4,.4,d),Z(e,[[g-.3,u+.1],[g-.22,u+.1],[g+.36,u+.74],[g+.28,u+.74]],d,d,.03),Q(e,g+.24,g+.4,u+.72,u+.78,-.8,.8,d),Hc(e,o-.08,o+.012,l+.62,l+.8,a/2-.55,a/2-.15,Ac),Hc(e,-o-.012,-o+.08,l+.62,l+.8,a/2-.55,a/2-.15,jc),gl(e,u+.12)}function hl(e,t){let n=t.len,r=t.wid,i=n/2,a=.36,o=a+t.body,s=X(`#f2b705`,.4),c=X(`#f4efdf`,.35),l=X(`#3a3d44`,.2),u=new Kc().to(-i+.1,a,Tc).to(i-.1,a,s).to(i,.48,s).to(i,o-.22,s).to(i-.3,o,s).to(-i+.3,o,s).to(-i,o-.22,s).to(-i,.48,s);Z(e,u.pts,u.edges,s,r/2,.1);let d=r/2+.008;Q(e,-i-.008,i+.008,1.4100000000000001,o-.24,-d,d,c);let f=1.5100000000000002,p=o-.42,m=n-.7;for(let t=0;t<5;t++)Q(e,-m/2+m*t/5+.09,-m/2+m*(t+1)/5-.09,f,p,-d-.006,d+.006,wc);Q(e,-i-.014,i+.014,f,p,-r/2+.3,r/2-.3,wc),Q(e,-i+.05,i-.05,1.34,1.3900000000000001,-d-.004,d+.004,l),Q(e,-i-.016,i+.016,.86,1.08,-.16,.16,Ac),Q(e,-i+.32,i-.32,o-.01,o+.025,r/2-.38,r/2-.12,c),Q(e,-i+.32,i-.32,o-.01,o+.025,-r/2+.12,-r/2+.38,c),Q(e,-.5,.5,o,o+.16,-.32,.32,l);let h=-i+.6;Z(e,[[.14,o+.12],[.26,o+.16],[h+.03,o+1.05],[h-.06,o+1]],l,l,.035),Q(e,h-.14,h+.06,o+.98,o+1.08,-.12,.12,l);for(let t of[i-1.7,-i+1.7])Q(e,t-.75,t+.75,.22,.38,-r/2+.4,r/2-.4,Tc),Gc(e,[t],.3,r,.14,.3,10);return gl(e,o+.16)}function gl(e,t){return{geometry:e.geometry(),triangles:e.triangles,roof:t}}var _l=new Map;function vl(e,t,n,r){let i=`${e}|${t}|${n}|${r.len}|${r.wid}|${r.body}`,a=_l.get(i);return a||(a=ul(e,t,n,r),_l.set(i,a)),a}var yl=null;function bl(){if(yl)return yl;let e=new B({vertexColors:!0,roughness:.6,metalness:.1});return e.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec2 aSurf;
varying vec2 vSurf;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vSurf = aSurf;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec2 vSurf;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
roughnessFactor = mix(roughnessFactor, 0.12, vSurf.y);`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += diffuseColor.rgb * vSurf.x * 1.4;`)},e.customProgramCacheKey=()=>`car-body-1`,yl=e,e}function xl(){try{return!(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`boxcars`)}catch{return!0}}var Sl={sedan:{len:4.3,wid:1.8,body:.75,top:27,acc:8},sport:{len:4.4,wid:1.85,body:.6,top:38,acc:12},van:{len:5.3,wid:2.05,body:1.35,top:22,acc:6},police:{len:4.5,wid:1.85,body:.75,top:35,acc:11},bus:{len:11,wid:2.5,body:2.3,top:16,acc:4},tram:{len:19,wid:2.4,body:2.5,top:14,acc:3.5},train:{len:25,wid:2.9,body:3,top:24,acc:3}},Cl={hatch:{len:3.95,wid:1.75},estate:{len:4.65,wid:1.8},suv:{len:4.6,wid:1.9,body:.88,top:30,acc:8},pickup:{len:5.4,wid:1.95,body:.95,top:28,acc:7},kei:{len:3.4,wid:1.48,body:.72,top:24,acc:6.5},scooter:{len:1.9,wid:.75,body:.4,top:20,acc:7},cab:{len:4.55,wid:1.9,body:.78},boxvan:{len:6.2,wid:2.1,body:1.3,top:22,acc:5},ambulance:{len:6,wid:2.1,body:1.3,top:30,acc:6},fire:{len:8.2,wid:2.45,body:1.6,top:20,acc:4.5}},wl={len:9,wid:2.3,body:2.4,top:5,acc:2.5},Tl=.53,El=[`#c8362e`,`#2f6fb5`,`#e8e6df`,`#2d2f33`,`#e0a526`,`#3f8f5a`,`#8a8f96`,`#7a3f8f`,`#d9703a`,`#5fa8b8`],Dl=new Ge(1,1,1),Ol=new Map;function kl(e,t=!1){let n=e+(t?`!`:``),r=Ol.get(n);return r||(r=new B({color:e,roughness:.55,metalness:.1,emissive:t?e:`#000`,emissiveIntensity:t?1.4:0}),Ol.set(n,r)),r}function $(e,t,n,r,i,a,o,s=!1){let c=new q(Dl,kl(e,s));return c.scale.set(t,n,r),c.position.set(i,a,o),c.castShadow=!0,c}function Al(e,t,n,r){if(!xl())return Ml(e,t,n,r);let i=vl(e,n,e===`police`?`#f2f2ee`:t,r),a=new L,o=new q(i.geometry,bl());o.castShadow=!0,a.add(o);let s=[];if(i.bar){let[e,t,n]=i.bar,r=$(`#ff2a2a`,.3,.14,.6,e,t,-n,!0),o=$(`#2a6bff`,.3,.14,.6,e,t,n,!0);r.material=r.material.clone(),o.material=o.material.clone(),s.push(r,o),a.add(r,o)}return{group:a,lights:s}}function jl(e){return vl(e.kind,e.look,e.kind===`police`?`#f2f2ee`:e.colour,e.spec).roof}function Ml(e,t,n,r){let i=new L,a=[];if(e===`bus`||e===`tram`||e===`train`){let o=e===`bus`?n===`painted`?t:`#e8b923`:n===`funicular`?`#f2b705`:e===`train`?`#2f5d8a`:`#e9e6df`,s=e===`bus`?`#20242b`:e===`train`?`#e9e6df`:`#c8362e`;i.add($(o,r.len,r.body,r.wid,0,.35+r.body/2,0)),i.add($(`#20242b`,r.len-.6,.7,r.wid+.04,0,.35+r.body*.68,0)),i.add($(s,r.len,.25,r.wid+.05,0,.35+r.body*.25,0)),i.add($(e===`bus`?`#f4f2ec`:s,r.len-1.2,.08,e===`bus`?r.wid-1.1:.7,0,.35+r.body+.04,0)),e===`tram`&&i.add($(`#3a3d44`,.7,r.body+.1,r.wid-.2,0,.35+r.body/2,0));for(let e of[-1,1])i.add($(`#fff6c8`,.08,.2,.45,r.len/2,.9,e*(r.wid/2-.35),!0)),i.add($(`#c01818`,.08,.2,.45,-r.len/2,.9,e*(r.wid/2-.35),!0));return{group:i,lights:a}}let o=e===`police`?`#f2f2ee`:t;if(i.add($(o,r.len,r.body,r.wid,0,.35+r.body/2,0)),n===`convertible`){i.add($(`#20242b`,.12,.42,r.wid*.86,.55,.35+r.body+.21,0));for(let e of[-1,1])i.add($(`#7a2f24`,.7,.3,.6,-.35,.35+r.body+.1,e*.42));i.add($(`#3a2a22`,.5,.16,r.wid*.84,-1.15,.35+r.body+.08,0));for(let e of[-1,1])i.add($(`#d9dde2`,.1,.14,r.wid+.06,e*(r.len/2+.02),.35+r.body*.3,0))}else if(n===`round`){i.add($(`#20242b`,1.9,.4,r.wid*.84,-.2,.35+r.body+.2,0)),i.add($(o,1.5,.16,r.wid*.76,-.25,.35+r.body+.48,0)),i.add($(o,.9,.1,r.wid*.6,-.3,.35+r.body+.61,0)),i.add($(o,.6,.22,r.wid*.7,-r.len/2+.5,.35+r.body+.11,0));for(let e of[-1,1])for(let t of[-1,1])i.add($(`#efe6c8`,.95,.12,.3,t*(r.len/2-.85),.35+r.body*.55,e*(r.wid/2+.03)))}else if(n===`roadster`)i.add($(`#20242b`,.1,.3,r.wid*.8,.35,.35+r.body+.15,0)),i.add($(`#2b2f36`,1,.08,r.wid*.7,-.3,.35+r.body+.04,0)),i.add($(`#c9ced6`,.1,.34,r.wid*.72,-.9,.35+r.body+.17,0)),i.add($(`#17181a`,.5,.03,r.wid*.9,r.len/2-.3,.35+r.body+.015,0));else if(n===`truck`)i.add($(`#f2f2ee`,1.5,.5,r.wid*.96,r.len/2-.8,.35+r.body+.25,0)),i.add($(`#20242b`,.1,.45,r.wid*.86,r.len/2-.04,.35+r.body+.22,0)),i.add($(`#8d949c`,r.len-2.6,.75,r.wid*.9,-.55,.35+r.body+.37,0)),i.add($(`#5c626a`,.7,.45,r.wid*.98,-r.len/2+.4,.35+r.body+.22,0));else if(e===`van`)i.add($(`#20242b`,.9,.5,r.wid*.92,r.len/2-.9,.35+r.body+.02,0));else{let t=n===`limo`?r.len-2.6:e===`sport`?1.7:2.1;i.add($(`#20242b`,t,.55,r.wid*.86,-.25,.35+r.body+.27,0)),i.add($(n===`coupe`?`#efe6c8`:o,t-.7,.06,r.wid*.8,-.25,.35+r.body+.57,0))}if(e===`police`){i.add($(`#1d3f8f`,1.5,r.body+.02,r.wid+.02,.1,.35+r.body/2,0));let e=$(`#ff2a2a`,.3,.16,.6,-.25,.35+r.body+.68,-.36,!0),t=$(`#2a6bff`,.3,.16,.6,-.25,.35+r.body+.68,.36,!0);e.material=e.material.clone(),t.material=t.material.clone(),a.push(e,t),i.add(e,t)}if(n===`coupe`)for(let e of[-.28,.28])i.add($(`#efe6c8`,r.len*.92,.02,.16,0,.35+r.body+.01,e));else e===`sport`&&i.add($(`#f5f5f0`,r.len*.9,.02,.32,0,.35+r.body+.01,0));if(n===`limo`)for(let e of[-1,1])i.add($(`#c9ced6`,r.len-.5,.05,.03,0,.35+r.body*.78,e*(r.wid/2+.01)));for(let e of[-1,1]){i.add($(`#fff6c8`,.08,.18,.4,r.len/2,.35+r.body*.6,e*(r.wid/2-.3),!0)),i.add($(`#c01818`,.08,.18,.4,-r.len/2,.35+r.body*.6,e*(r.wid/2-.3),!0));for(let t of[-1,1])i.add($(`#17181a`,.7,.66,.26,t*(r.len/2-.85),.33,e*(r.wid/2-.05)))}return{group:i,lights:a}}var Nl=1.5,Pl=.3,Fl=class{kind;colour;look;x=0;y=0;th=0;vx=0;vy=0;hp=100;driver=`none`;path=null;rail=null;ahead=[];get onRails(){return!!this.rail&&this.driver===`ai`&&this.hp>0}controls={throttle:0,steer:0,handbrake:!1};spec;mesh;lights;r;a;offs;mass;dwell=0;lastStop=-1;stuck=0;backing=0;pushy=0;stale=0;knock=0;heavy=0;dent=1;gone=!1;sink=0;under=!1;constructor(e,t=El[Math.floor(Math.random()*El.length)],n,r=``){this.kind=e,this.colour=t,this.look=r;let i=r===`funicular`?wl:Cl[r];this.spec=n||i?{...Sl[e],...i,...n}:Sl[e];let a=Al(e,t,r,this.spec);this.mesh=a.group,Qa(this.mesh),this.lights=a.lights,this.r=this.spec.wid/2+.05,this.a=this.spec.len/2-this.r,this.mass=this.spec.len*this.spec.wid*(e===`train`?12:this.spec.len>7?2:1),this.offs=this.spec.len>7?[1,.5,0,-.5,-1]:[1,-1]}get painted(){return this.look===`painted`}get speed(){return Math.hypot(this.vx,this.vy)}get forward(){return this.vx*Math.cos(this.th)+this.vy*Math.sin(this.th)}get asleep(){return this.driver===`none`&&this.vx===0&&this.vy===0}step(e,t){let n=this.controls,r=this.hp<=0,i=Math.cos(this.th),a=Math.sin(this.th),o=this.vx*i+this.vy*a,s=Math.min(.55,Math.atan(57/Math.max(1,o*o))),c=o*Math.tan(n.steer*s)/2.6;if(n.handbrake&&this.driver===`player`){let e=3*n.steer*Math.min(1,Math.hypot(this.vx,this.vy)/6);Math.abs(e)>Math.abs(c)&&(c=e)}this.th+=c*e,i=Math.cos(this.th),a=Math.sin(this.th);let l=this.vx*i+this.vy*a,u=this.vx*a-this.vy*i,d=this.heavy,f=this.spec.top*(this.hp<35?.7:1)*(1-.15*d),p=1-.28*d;if(n.throttle>0&&!r?l<f&&(l+=this.spec.acc*p*n.throttle*e*(1-.55*Math.max(0,l)/f)):n.throttle<0&&(l>.4?l=Math.max(0,l+(20-7*d)*n.throttle*e):r||(l=Math.max(-8,l+6*n.throttle*e))),this.driver===`player`&&!this.under&&(Math.abs(l)>.6||n.throttle!==0)){let o=(t.groundY(this.x+i*2.5,this.y+a*2.5)-t.groundY(this.x-i*2.5,this.y-a*2.5))/5;if(Math.abs(o)>.025){let t=Math.min((21+9*d)*Math.abs(o),this.spec.acc*(.62-.02*d));if(o>0&&n.throttle>0&&!r&&l<3.6){let e=this.spec.acc*p*n.throttle*(1-.55*Math.max(0,l)/f);t=Math.min(t,Math.max(e-Nl,t*Pl))}if(o<0&&n.throttle<0&&!r&&l<=.4&&l>-3.6){let e=6*-n.throttle;t=Math.min(t,Math.max(e-Nl,t*Pl))}l-=Math.sign(o)*t*e,l=Math.min(l,f*1.3)}}let m=(n.throttle===0||r?2.2:.4)+(n.handbrake?9:0);l-=l*.12*e,l-=Math.sign(l)*Math.min(Math.abs(l),m*e),u*=Math.exp(-(n.handbrake?1.8:7.5)*e),Math.abs(l)<.02&&Math.abs(u)<.02&&(l=0,u=0),this.vx=i*l+a*u,this.vy=a*l-i*u;let h=this.x,g=this.y;this.x+=this.vx*e,this.y+=this.vy*e;let _=this.driver===`ai`&&(this.kind===`train`||this.kind===`tram`);_||t.tunnels?.step(this),this.driver!==`player`&&!this.under&&t.inWater(this.x,this.y)&&(t.inWater(h,g)||(this.x=h,this.y=g,this.hit(this.speed*.5),this.vx*=-.3,this.vy*=-.3));let v={x:this.x+i*this.a,y:this.y+a*this.a},y={x:this.x-i*this.a,y:this.y-a*this.a},b=_||this.under?null:t.solids.push(v,this.r),x=_||this.under?null:t.solids.push(y,this.r);if(b||x){this.x=(v.x+y.x)/2,this.y=(v.y+y.y)/2,this.th=Math.atan2(v.y-y.y,v.x-y.x);for(let e of[b,x]){if(!e)continue;let t=this.vx*e.nx+this.vy*e.ny;t<0&&(this.vx-=1.15*t*e.nx,this.vy-=1.15*t*e.ny,this.hit(-t))}this.vx*=.99,this.vy*=.99}let S=t.half-4;Math.abs(this.x)>S&&(this.x=Math.sign(this.x)*S,this.vx=0),Math.abs(this.y)>S&&(this.y=Math.sign(this.y)*S,this.vy=0)}hit(e){this.knock=Math.max(this.knock,e),e>8&&this.kind!==`train`&&(this.hp=Math.max(0,this.hp-(e-8)*2*this.dent))}place(e){if(this.mesh.visible=!this.under,this.mesh.position.set(this.x,e.groundY(this.x,this.y)-this.sink,-this.y),this.mesh.rotation.y=this.th,this.mesh.rotation.z=this.sink*.12,this.look===`funicular`){let[t,n]=Il(e,this.x,this.y,this.th,this.spec.len);this.mesh.position.y+=t,this.mesh.rotation.z=Math.max(-.53,Math.min(Tl,n))}}};function Il(e,t,n,r,i){let a=i*.35,o=Math.cos(r)*a,s=Math.sin(r)*a,c=e.groundY(t+o,n+s),l=e.groundY(t-o,n-s);return[Math.max(0,(c+l)/2-e.groundY(t,n)),Math.atan2(c-l,2*a)]}function Ll(e,t){let n=e.a+e.r+t.a+t.r;if(Math.abs(e.x-t.x)>n||Math.abs(e.y-t.y)>n)return 0;let r=0;for(let n of e.offs)for(let i of t.offs){let a=Math.cos(e.th),o=Math.sin(e.th),s=Math.cos(t.th),c=Math.sin(t.th),l=t.x+s*t.a*i-(e.x+a*e.a*n),u=t.y+c*t.a*i-(e.y+o*e.a*n),d=Math.hypot(l,u),f=e.r+t.r-d;if(f<=0||d<1e-6)continue;let p=l/d,m=u/d,h=e.onRails&&!t.onRails,g=t.onRails&&!e.onRails,_=h?0:g?1:t.mass/(e.mass+t.mass),v=f/2;e.x-=p*f*_,e.y-=m*f*_,t.x+=p*f*(1-_),t.y+=m*f*(1-_),h||(e.th+=(a*-m-o*-p)*v*n*.35/e.a/(e.offs.length>2?4:1)),g||(t.th+=(s*m-c*p)*v*i*.35/t.a/(t.offs.length>2?4:1));let y=(t.vx-e.vx)*p+(t.vy-e.vy)*m;if(y<0){let n=-1.2*y/(1/e.mass+1/t.mass);e.vx-=n/e.mass*p,e.vy-=n/e.mass*m,t.vx+=n/t.mass*p,t.vy+=n/t.mass*m,r=Math.max(r,-y)}}return r>0&&(e.hit(r*.8),t.hit(r*.8)),r}var Rl=[`saloon`,`hatch`,`estate`,`suv`,`pickup`,`kei`,`scooter`,`taxi`],zl=(e,t,n,r,i,a,o,s)=>({saloon:e,hatch:t,estate:n,suv:r,pickup:i,kei:a,scooter:o,taxi:s}),Bl=[{name:`Japan`,box:[30,129.4,46,146],mix:zl(.12,.2,.04,.1,.01,.32,.08,.13),taxi:`twotone`,why:`a third of the cars are kei cars, tall little boxes; few pickups; taxis in two colours`},{name:`China and Korea`,box:[18,97,54,129.6],mix:zl(.34,.1,.02,.26,.02,0,.16,.1),taxi:`twotone`,why:`saloons and SUVs, electric scooters by the many; taxis often in two colours`},{name:`South Asia`,box:[5,61,37,93],mix:zl(.12,.25,.02,.1,.03,0,.38,.1),taxi:`yellow`,why:`small hatchbacks and a sea of motorbikes and scooters; taxis yellow (or black and yellow)`},{name:`South-East Asia`,box:[-11,92,18,141],mix:zl(.1,.15,.02,.1,.08,0,.45,.1),taxi:`sign`,why:`motorbikes and scooters by far the most; pickups at work; taxis in every colour, with a sign`},{name:`Britain and Ireland`,box:[49.9,-10.7,59,1.8],mix:zl(.14,.36,.12,.2,.02,0,.03,.13),taxi:`black`,why:`hatchbacks and estates, more SUVs lately; the tall black cab`},{name:`France and the Low Countries`,box:[46,-5,53.6,7.5],mix:zl(.1,.4,.12,.2,.01,0,.07,.1),taxi:`sign`,why:`small hatchbacks above all; taxis in any colour with a lit sign on the roof`},{name:`Central and northern Europe`,box:[46.5,5.5,71,32],mix:zl(.14,.3,.18,.22,.01,0,.05,.1),taxi:`sign`,why:`hatchbacks and estates, a fifth SUVs; taxis in any colour with a sign`},{name:`Germany`,box:[47.2,5.8,55.1,15.1],weight:2,mix:zl(.14,.3,.18,.22,.01,0,.05,.1),taxi:`ivory`,why:`as central Europe, but its taxis are light ivory (cream)`},{name:`Southern Europe`,box:[35,-10,46,30],mix:zl(.08,.4,.05,.14,.01,0,.22,.1),taxi:`white`,why:`small hatchbacks and many scooters; most taxis white`},{name:`Eastern Europe and Russia`,box:[44,22,70,180],mix:zl(.3,.25,.08,.22,.03,0,.02,.1),taxi:`yellow`,why:`saloons and hatchbacks, SUVs; taxis often yellow`},{name:`North America`,box:[24,-170,72,-52],mix:zl(.3,.04,.02,.32,.22,0,.01,.09),taxi:`yellow`,why:`SUVs and pickups are most of what is sold, then saloons; the yellow taxi of New York`},{name:`Mexico`,box:[14.5,-118,29,-86.7],weight:2,mix:zl(.3,.25,.02,.15,.12,0,.06,.1),taxi:`sign`,why:`small saloons and hatchbacks, pickups; taxis in each city’s own colours`},{name:`Central America and the Caribbean`,box:[7,-92,23.3,-59],mix:zl(.25,.2,0,.15,.18,0,.1,.12),taxi:`sign`,why:`saloons, hatchbacks and many pickups; motorbikes; taxis with a sign`},{name:`Brazil`,box:[-34,-58,5.5,-34],mix:zl(.2,.38,.02,.15,.07,0,.08,.1),taxi:`white`,why:`small hatchbacks above all, motorbikes; taxis white (São Paulo)`},{name:`Rio de Janeiro`,box:[-23.1,-43.8,-22.7,-43.1],weight:3,mix:zl(.2,.38,.02,.15,.07,0,.08,.1),taxi:`yellow`,why:`as Brazil, but its taxis are yellow`},{name:`The rest of South America`,box:[-56,-82,13,-58],mix:zl(.28,.26,.02,.15,.12,0,.07,.1),taxi:`yellow`,why:`saloons and hatchbacks, pickups; taxis mostly yellow`},{name:`North Africa and the Middle East`,box:[12,-18,38,63],mix:zl(.36,.15,.02,.22,.12,0,.03,.1),taxi:`white`,why:`saloons and SUVs, pickups at work; taxis often white`},{name:`Africa south of the Sahara`,box:[-35,-18,12,52],mix:zl(.28,.2,.03,.15,.16,0,.08,.1),taxi:`sign`,why:`saloons and hatchbacks, many of them older, and pickups; motorbike taxis in many towns`},{name:`Australia and New Zealand`,box:[-48,112,-10,179],mix:zl(.18,.2,.05,.3,.16,0,.02,.09),taxi:`sign`,why:`SUVs and utes (pickups) beside hatchbacks; taxis with a sign`}],Vl={name:`elsewhere`,box:[-90,-180,90,180],mix:zl(.3,.26,.05,.2,.07,0,.04,.08),taxi:`sign`,why:`nothing known: saloons and hatchbacks, SUVs, a few of the rest`},Hl=[[``,.72],[`boxvan`,.2],[`ambulance`,.05],[`fire`,.03]];function Ul(e,t){let n=Object.fromEntries(Rl.map(e=>[e,0])),r=[],i=0,a=0,o=Vl.taxi,s=0;for(let n of Bl){let[c,l,u,d]=n.box,f=Math.min(e-c,u-e,t-l,d-t),p=Math.max(0,Math.min(1,(f+1)/2));if(p<=0)continue;let m=p*(n.weight??1);r.push({habit:n,w:m}),i=Math.max(i,p),a+=m,p>=.5&&m>s&&(s=m,o=n.taxi)}let c=1-i;for(let{habit:e,w:t}of r)for(let r of Rl)n[r]+=e.mix[r]*t*i/a;for(let e of Rl)n[e]+=Vl.mix[e]*c;return{mix:n,taxi:o}}function Wl(e){switch(e){case`yellow`:return{look:`taxi`,colour:`#f2c318`};case`ivory`:return{look:`taxi`,colour:`#efe3b8`};case`white`:return{look:`taxi`,colour:`#f2f2ee`};case`black`:return{look:`cab`,colour:`#1b1d21`};case`twotone`:return{look:`taxi2`,colour:`#2f4f3a`};default:return{look:`taxi`,colour:null}}}function Gl(e,t,n,r=!1){if(e===`van`){let e=Hl.filter(([e])=>!r||e!==`ambulance`&&e!==`fire`),t=e.reduce((e,[,t])=>e+t,0),i=n()*t;for(let[t,n]of e)if((i-=n)<0)return{look:t,colour:t===`ambulance`?`#f2f2ee`:t===`fire`?`#c62a24`:null};return{look:``,colour:null}}let i=Rl.filter(e=>!r||e!==`scooter`),a=i.reduce((e,n)=>e+t.mix[n],0),o=n()*a;for(let e of i)if(!((o-=t.mix[e])>=0)){if(e===`saloon`)break;return e===`taxi`?Wl(t.taxi):{look:e,colour:null}}return{look:``,colour:null}}var Kl={fuel:`supply`,fire:`rush`,police:`clean`},ql={plain:260,supply:230,rush:220,clean:280},Jl=(e,t)=>Math.min(ql[e],t);function Yl(e,t,n,r){let i=Math.round(n*(e===`rush`?6:2)/10)*10;return e===`supply`&&r&&(i+=Math.round(t*.2/10)*10),t+i}var Xl=.1,Zl=e=>1+Xl*(Math.min(10,Math.max(1,e))-1),Ql=(e,t=1)=>Math.round(Math.min(300,e)*Zl(t)),$l={plain:`#2bd4e0`,supply:`#ff8a1f`,rush:`#ff3b30`,clean:`#3d74ff`,party:`#ff5cb8`,home:`#5fd08a`},eu=`#ffd400`;function tu(e){return(t,n,r)=>e.free(t,n,r)&&!e.roofs?.overNear(t,n,2.5)}function nu(e){return(t,n)=>!e.solids.inside(t,n)&&!e.roofs?.overNear(t,n,2.5)}function ru(e,t,n,r){let i=e.lines[n].len;for(let a=0;a<=24;a+=2)for(let o of a?[r+a,r-a]:[r]){if(o<0||o>i)continue;let[r,a]=e.point(n,o);if(t(r,a,1))return o}return null}var iu={fuel:`fuel`,fire_station:`fire`,police:`police`},au=class{cell;cells=new Map;constructor(e){this.cell=e}add(e){let t=`${Math.floor(e.x/this.cell)},${Math.floor(e.y/this.cell)}`,n=this.cells.get(t);n?n.push(e):this.cells.set(t,[e])}near(e,t,n,r=()=>!0){let i=Math.floor(e/this.cell),a=Math.floor(t/this.cell);for(let o=-1;o<=1;o++)for(let s=-1;s<=1;s++)for(let c of this.cells.get(`${i+s},${a+o}`)??[])if(Math.hypot(c.x-e,c.y-t)<n&&r(c))return!0;return!1}};function ou(e,t,n,r){let i=[],a=new au(40);for(let o of e){let e=o.tile.layers.poi;if(!e)continue;let s=2**o.z;for(let c=0;c<e.length;c++){let l=e.feature(c);if(l.type!==1)continue;let u=r[String(l.properties.subclass??``)];if(!u)continue;let d=l.loadGeometry()[0]?.[0];if(!d||d.x<0||d.y<0||d.x>=e.extent||d.y>=e.extent)continue;let f=(o.x+d.x/e.extent)/s*360-180,p=Math.atan(Math.sinh(Math.PI*(1-2*(o.y+d.y/e.extent)/s)))*180/Math.PI,[m,h]=t.toLocal(f,p);if(Math.abs(m)>n||Math.abs(h)>n||a.near(m,h,40,e=>e.kind===u))continue;let g={kind:u,x:m,y:h};i.push(g),a.add(g)}}return i}function su(e,t,n){return ou(e,t,n,iu)}function cu(e,t,n){return ou(e,t,n,{bank:`bank`})}function lu(e,t,n){return ou(e,t,n,{car:`garage`,car_repair:`garage`})}var uu={restaurant:`restaurant`,fast_food:`restaurant`,supermarket:`shop`,convenience:`shop`};function du(e,t,n){return ou(e,t,n,uu).map(e=>({kind:`food`,food:e.kind,x:e.x,y:e.y}))}var fu=new Set([`school`,`kindergarten`,`college`,`university`,`place_of_worship`,`hospital`,`clinic`,`cemetery`,`grave_yard`,`prison`,`embassy`,`diplomatic`]);function pu(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.poi;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==1||!fu.has(String(s.properties.subclass??``))&&!fu.has(String(s.properties.class??``)))continue;let c=s.loadGeometry()[0]?.[0];if(!c||c.x<0||c.y<0||c.x>=e.extent||c.y>=e.extent)continue;let l=(i.x+c.x/e.extent)/a*360-180,u=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+c.y/e.extent)/a)))*180/Math.PI,[d,f]=t.toLocal(l,u);Math.abs(d)<=n&&Math.abs(f)<=n&&r.push({x:d,y:f})}}return r}function mu(e,t,n){let r=(Math.imul(e,2654435761)^Math.imul(t,2246822507)^Math.imul(n,3266489909))>>>0;return r=Math.imul(r^r>>>15,739982445)>>>0,r=Math.imul(r^r>>>12,695872825)>>>0,((r^r>>>15)>>>0)/4294967296}var hu=[`fuel`,`fire`,`police`,`bank`,`food`,`garage`],gu=.011,_u=450;function vu(e,t,n,r,i=[`fuel`,`fire`,`police`]){let a=[],o=t.toLngLat(-n,-n),s=t.toLngLat(n,n);for(let c=Math.floor(o.lat/gu);c<=Math.floor(s.lat/gu);c++){let l=gu/Math.max(.2,Math.cos((c+.5)*gu*Math.PI/180));for(let u=Math.floor(o.lon/l);u<=Math.floor(s.lon/l);u++)for(let o of i){let i=hu.indexOf(o),s=(c+.15+.7*mu(c,u,i*2+1))*gu,d=(u+.15+.7*mu(c,u,i*2+2))*l,[f,p]=t.toLocal(d,s);if(Math.abs(f)>n-40||Math.abs(p)>n-40||e.some(e=>e.kind===o&&Math.hypot(e.x-f,e.y-p)<_u))continue;let m=r.nearest(f,p,240,`traffic`);if(!m)continue;let[h,g]=r.point(m.line,m.s),[_,v]=r.heading({line:m.line,s:m.s,dir:1}),y=r.lines[m.line].w/2+7;a.push({kind:o,x:h+v*y,y:g-_*y,invented:!0})}}return a}var yu=new Map;function bu(e,t=!1){let n=yu.get(e+t);if(n)return n;let r=document.createElement(`canvas`);r.width=r.height=128;let i=r.getContext(`2d`),a=e=>{i.beginPath(),i.arc(64,64,60,0,Math.PI*2),i.fillStyle=`#16181c`,i.fill(),i.beginPath(),i.arc(64,64,50,0,Math.PI*2),i.fillStyle=e,i.fill()};if(e===`fuel`)a(`#e8862e`),i.fillStyle=`#16181c`,i.fillRect(38,34,34,58),i.fillRect(32,90,46,8),i.fillStyle=`#f4f1ea`,i.fillRect(44,41,22,16),i.lineWidth=7,i.lineCap=`round`,i.strokeStyle=`#16181c`,i.beginPath(),i.moveTo(72,56),i.lineTo(88,56),i.lineTo(88,84),i.stroke();else if(e===`fire`)a(`#f4f1ea`),i.fillStyle=`#d8362e`,i.beginPath(),i.moveTo(64,24),i.bezierCurveTo(70,46,94,54,90,80),i.bezierCurveTo(88,96,76,104,64,104),i.bezierCurveTo(52,104,40,96,38,80),i.bezierCurveTo(36,66,46,60,50,50),i.bezierCurveTo(54,58,58,60,60,56),i.bezierCurveTo(64,46,60,34,64,24),i.fill(),i.fillStyle=`#ffd400`,i.beginPath(),i.moveTo(64,66),i.bezierCurveTo(72,76,78,82,74,92),i.bezierCurveTo(72,99,56,99,54,92),i.bezierCurveTo(51,82,60,78,64,66),i.fill();else if(e===`restaurant`)a(`#d8457f`),i.fillStyle=`#f4f1ea`,i.fillRect(46,30,5,22),i.fillRect(55,30,5,22),i.fillRect(37,30,5,22),i.beginPath(),i.moveTo(37,50),i.lineTo(60,50),i.bezierCurveTo(60,60,54,64,52,64),i.lineTo(45,64),i.bezierCurveTo(43,64,37,60,37,50),i.fill(),i.fillRect(44,62,9,38),i.beginPath(),i.moveTo(76,100),i.lineTo(76,30),i.bezierCurveTo(90,36,92,56,88,70),i.lineTo(84,70),i.lineTo(84,100),i.closePath(),i.fill();else if(e===`shop`){a(`#d8457f`),i.strokeStyle=`#f4f1ea`,i.lineWidth=7,i.lineCap=`round`,i.beginPath(),i.arc(64,58,20,Math.PI,0),i.stroke(),i.fillStyle=`#f4f1ea`,i.beginPath(),i.moveTo(30,56),i.lineTo(98,56),i.lineTo(90,96),i.lineTo(38,96),i.closePath(),i.fill(),i.fillStyle=`#d8457f`;for(let e of[50,64,78])i.fillRect(e-3,64,6,24)}else if(e===`bank`){a(`#6a4fc2`),i.fillStyle=`#f4f1ea`,i.beginPath(),i.moveTo(64,26),i.lineTo(98,46),i.lineTo(30,46),i.closePath(),i.fill(),i.fillRect(32,49,64,6);for(let e of[38,59,80])i.fillRect(e,58,10,28);i.fillRect(30,89,68,9)}else if(e===`garage`)a(`#b9c2cc`),i.fillStyle=`#16181c`,i.beginPath(),i.moveTo(64,22),i.lineTo(104,44),i.lineTo(98,53),i.lineTo(64,34),i.lineTo(30,53),i.lineTo(24,44),i.closePath(),i.fill(),i.fillRect(28,48,8,46),i.fillRect(92,48,8,46),i.beginPath(),i.moveTo(50,58),i.lineTo(78,58),i.lineTo(84,72),i.lineTo(84,90),i.lineTo(44,90),i.lineTo(44,72),i.closePath(),i.fill(),i.fillRect(46,88,9,10),i.fillRect(73,88,9,10),i.fillStyle=`#b9c2cc`,i.beginPath(),i.moveTo(53,62),i.lineTo(75,62),i.lineTo(78,70),i.lineTo(50,70),i.closePath(),i.fill(),i.fillRect(48,76,8,6),i.fillRect(72,76,8,6);else{a(`#1f4fa8`),i.fillStyle=`#f4f1ea`,i.beginPath(),i.moveTo(64,28),i.lineTo(92,38),i.lineTo(92,64),i.bezierCurveTo(92,84,78,96,64,102),i.bezierCurveTo(50,96,36,84,36,64),i.lineTo(36,38),i.closePath(),i.fill(),i.fillStyle=`#1f4fa8`,i.beginPath();for(let e=0;e<10;e++){let t=-Math.PI/2+e*Math.PI/5,n=e%2?7:17;i.lineTo(64+Math.cos(t)*n,62+Math.sin(t)*n)}i.closePath(),i.fill()}return t&&(i.setLineDash([15,11]),i.lineWidth=9,i.strokeStyle=`#f4f1ea`,i.beginPath(),i.arc(64,64,55,0,Math.PI*2),i.stroke()),yu.set(e+t,r),r}var xu=[{colour:`#e0569b`,word:`pink`},{colour:`#9ccc3a`,word:`lime-green`}],Su=[{kind:`sedan`,word:`car`},{kind:`van`,word:`van`},{kind:`sport`,word:`sports car`}];function Cu(e,t=150,n=Math.random){let r=n()*Math.PI*2,i=t*(.3+.35*n());return{x:e[0]+Math.cos(r)*i,y:e[1]+Math.sin(r)*i,r:t}}function wu(e,t){let n=Math.max(55,e.r*.6),r=(e.x+t[0])/2,i=(e.y+t[1])/2,a=Math.hypot(t[0]-r,t[1]-i);return a>n*.7&&(r=t[0]+(r-t[0])/a*n*.7,i=t[1]+(i-t[1])/a*n*.7),{x:r,y:i,r:n}}var Tu=(e,t)=>e<14||e<40&&t,Eu=e=>Math.min(300,Math.max(150,Math.round(e*.75/10)*10)),Du=new Set([`motorway`,`primary`,`secondary`,`tertiary`,`minor`,`service`]),Ou=new Set([`primary`,`secondary`,`tertiary`,`minor`,`service`,`path`]),ku=new Set([`motorway`,`primary`,`secondary`,`tertiary`,`minor`]),Au={motorway:21,primary:14,secondary:12.5,tertiary:11,minor:8.5,service:5},ju=32,Mu=6,Nu=2.5,Pu=200,Fu=80,Iu=60,Lu=-.5,Ru=8,zu=2.2,Bu=7.5,Vu=.94,Hu=48,Uu=80,Wu=e=>e*10+5e3,Gu=12,Ku=class{half;leftHand;lines=[];cells=new Map;segLine=[];segIdx=[];trafficLines=[];walkLines=[];driveLines=[];tramLines=[];trainLines=[];bps=[];nodeAt=[];nodeLine=[];nodeS=[];adj=[];constructor(e,t,n=!1){this.half=t,this.leftHand=n;let r=new Map;for(let t of e){let e=t.kind===`rail`&&t.widthM<2,n=t.kind===`rail`&&!e;if(!Du.has(t.kind)&&!Ou.has(t.kind)&&!e&&!n)continue;let i=[];for(let e of t.pts){let t=i[i.length-1];(!t||Math.hypot(e[0]-t[0],e[1]-t[1])>.05)&&i.push(e)}if(i.length<2)continue;let a=new Float32Array(i.length);for(let e=1;e<i.length;e++)a[e]=a[e-1]+Math.hypot(i[e][0]-i[e-1][0],i[e][1]-i[e-1][1]);let o=a[i.length-1];if(o<2)continue;let s=this.lines.length;e&&t.railDir&&r.set(s,t.railDir),this.lines.push({kind:t.kind,pts:i,cum:a,len:o,w:t.widthM,bridge:t.bridge,drive:Du.has(t.kind),walk:Ou.has(t.kind),traffic:ku.has(t.kind),tram:e,train:n,funicular:n&&!!t.funicular,piece:-1,short:!1,oneway:t.oneway??0,railWay:null,steps:!!t.steps,passage:!!t.passage,tunnel:!!t.tunnel,portal:[!1,!1],mouth:[0,0],bore:-1,ends:[[],[]],joins:[]});for(let e=0;e<i.length-1;e++){let t=this.segLine.length;this.segLine.push(s),this.segIdx.push(e);let[n,r]=i[e],[a,o]=i[e+1],c=Math.floor(Math.min(n,a)/ju),l=Math.floor(Math.max(n,a)/ju),u=Math.floor(Math.min(r,o)/ju),d=Math.floor(Math.max(r,o)/ju);for(let e=u;e<=d;e++)for(let n=c;n<=l;n++){let r=qu(n,e),i=this.cells.get(r);i?i.push(t):this.cells.set(r,[t])}}}this.connect(),this.markShort(),this.markTunnels(),this.railSides(r),this.lines.forEach((e,t)=>{e.tunnel||(e.traffic&&this.trafficLines.push(t),e.walk&&this.walkLines.push(t),e.drive&&this.driveLines.push(t),e.tram&&!e.short&&this.tramLines.push(t),e.train&&!e.short&&this.trainLines.push(t))}),this.graph()}graph(){this.lines.forEach((e,t)=>{if(!e.drive){this.bps.push(new Float32Array),this.nodeAt.push(new Int32Array);return}let n=[0,...e.joins.filter(e=>this.lines[e.line].drive).map(e=>e.s),e.len].sort((e,t)=>e-t).filter((e,t,n)=>t===0||e-n[t-1]>.01),r=new Int32Array(n.length);n.forEach((e,i)=>{r[i]=this.adj.length,this.adj.push([]),this.nodeLine.push(t),this.nodeS.push(e),i>0&&(this.adj[r[i]].push([r[i-1],e-n[i-1],-1]),this.adj[r[i-1]].push([r[i],e-n[i-1],1]))}),this.bps.push(Float32Array.from(n)),this.nodeAt.push(r)}),this.lines.forEach((e,t)=>{if(e.drive){for(let n of e.joins){if(!this.lines[n.line].drive)continue;let e=this.nodeNear(t,n.s),r=this.nodeNear(n.line,n.s2);this.adj[e].push([r,1,0]),this.adj[r].push([e,1,0])}for(let n of[0,1]){let r=this.nodeAt[t][n===0?0:this.nodeAt[t].length-1];for(let t of e.ends[n]){if(!this.lines[t.line].drive)continue;let e=this.nodeNear(t.line,t.s);this.adj[r].push([e,1,0]),this.adj[e].push([r,1,0])}}}})}nodeNear(e,t){let n=this.bps[e],r=0;for(let e=1;e<n.length;e++)Math.abs(n[e]-t)<Math.abs(n[r]-t)&&(r=e);return this.nodeAt[e][r]}around(e,t){let n=this.bps[e],r=0;for(;r<n.length-2&&n[r+1]<t;)r++;return[[this.nodeAt[e][r],Math.abs(t-n[r])],[this.nodeAt[e][r+1],Math.abs(n[r+1]-t)]]}toll(e,t,n){return t===0||Xu(this.lines[e],t)?n:Wu(n)}tollNear(e,t,n){return n<=Gu?n:this.toll(e,t,n)}slice(e,t,n){let r=this.lines[e],i=[this.point(e,t)];if(n>=t)for(let e=0;e<r.pts.length;e++)r.cum[e]>t&&r.cum[e]<n&&i.push(r.pts[e]);else for(let e=r.pts.length-1;e>=0;e--)r.cum[e]<t&&r.cum[e]>n&&i.push(r.pts[e]);return i.push(this.point(e,n)),i}field(e,t){let n=this.nearest(e,t,200,`drive`);if(!n)return null;let r=new Float64Array(this.adj.length).fill(1/0),i=new Float64Array(this.adj.length).fill(1/0),a=[],o=(e,t)=>{a.push([e,t]);let n=a.length-1;for(;n>0;){let e=n-1>>1;if(a[e][0]<=a[n][0])break;[a[e],a[n]]=[a[n],a[e]],n=e}},s=()=>{let e=a[0],t=a.pop();if(a.length){a[0]=t;let e=0;for(;;){let t=e*2+1,n=t+1,r=e;if(t<a.length&&a[t][0]<a[r][0]&&(r=t),n<a.length&&a[n][0]<a[r][0]&&(r=n),r===e)break;[a[r],a[e]]=[a[e],a[r]],e=r}}return e};for(this.around(n.line,n.s).forEach(([e,t],a)=>{let s=this.tollNear(n.line,a===0?1:-1,t);s<r[e]&&(r[e]=s,i[e]=t,o(s,e))});a.length;){let[e,t]=s();if(!(e>r[t]))for(let[n,a,s]of this.adj[t]){let c=this.toll(this.nodeLine[t],-s,a);e+c<r[n]&&(r[n]=e+c,i[n]=i[t]+a,o(e+c,n))}}return{dist:r,metres:i,line:n.line,s:n.s,x:n.x,y:n.y}}route(e,t,n,r=1/0,i=!1){let a=i&&this.nearest(t,n,30,`drive`,!1,!0)||this.nearest(t,n,120,`drive`);if(!a)return null;let[o,s]=this.around(a.line,a.s),c=e.dist[o[0]]+this.tollNear(a.line,-1,o[1]),l=e.dist[s[0]]+this.tollNear(a.line,1,s[1]),u=c<=l?o:s,d=Math.min(c,l),f=this.around(e.line,e.s);if(a.line===e.line&&f[0][0]===o[0]&&f[1][0]===s[0]){let t=Math.abs(a.s-e.s),n=this.tollNear(a.line,e.s>=a.s?1:-1,t);if(n<=d)return{pts:this.slice(a.line,a.s,e.s),metres:t,against:n>t+1}}if(!Number.isFinite(d))return null;let p=e.metres[u[0]]+u[1],m=this.slice(a.line,a.s,this.nodeS[u[0]]),h=u[0],g=u[1];for(let t=0;t<5e3&&g<r;t++){let t=f[0][0]===h?1:f[1][0]===h?-1:0;if(t&&this.tollNear(e.line,t,Math.abs(this.nodeS[h]-e.s))<=e.dist[h]+1e-6)break;let n=-1,r=1/0,i=0;for(let[t,a,o]of this.adj[h]){let s=e.dist[t]+this.toll(this.nodeLine[h],o,a);e.dist[t]<e.dist[h]-1e-6&&s<r&&(n=t,r=s,i=a)}if(n<0)break;this.nodeLine[n]===this.nodeLine[h]?m.push(...this.slice(this.nodeLine[h],this.nodeS[h],this.nodeS[n]).slice(1)):m.push(this.point(this.nodeLine[n],this.nodeS[n])),g+=i,h=n}return g<r&&this.nodeLine[h]===e.line&&m.push(...this.slice(e.line,this.nodeS[h],e.s).slice(1)),{pts:m,metres:p,against:d>p+1}}markTunnels(){let e=this.lines.map((e,t)=>t),t=t=>{for(;e[t]!==t;)t=e[t]=e[e[t]];return t},n=this.half-10,r=new Map;this.lines.forEach((n,r)=>{if(n.tunnel){n.walk=!1;for(let i of[...n.ends[0],...n.ends[1],...n.joins])this.lines[i.line].tunnel&&(e[t(r)]=t(i.line));n.portal=[0,1].map(e=>n.ends[e].some(e=>!this.lines[e.line].tunnel&&this.lines[e.line].drive))}}),this.lines.forEach((e,i)=>{if(!e.tunnel)return;let a=r.get(t(i))??{portals:0,edges:0};for(let t of[0,1]){let[r,i]=e.pts[t?e.pts.length-1:0];e.portal[t]?a.portals++:!e.ends[t].length&&(Math.abs(r)>n||Math.abs(i)>n)&&a.edges++}r.set(t(i),a)}),this.lines.forEach((e,n)=>{if(!e.tunnel)return;let i=r.get(t(n));if(e.bore=t(n),i.portals>=1&&i.portals+i.edges>=2)for(let t of[0,1])e.portal[t]&&(e.mouth[t]=this.mouthAt(n,t));else e.drive=!1,e.traffic=!1,e.portal=[!1,!1]})}tunnelRun(e){let t=[e];for(let n of[0,1]){let r=e,i=n;for(let e=0;e<50;e++){let e=this.lines[r],[n,a]=this.heading({line:r,s:i?e.len:0,dir:i?1:-1}),o=-1,s=0;for(let r of e.ends[i]){let e=this.lines[r.line];if(!e.tunnel||!e.drive||t.includes(r.line)||r.s>3&&r.s<e.len-3)continue;let i=r.s<3?0:1,[c,l]=this.heading({line:r.line,s:i?e.len:0,dir:i?-1:1});if(n*c+a*l>.7){o=r.line,s=+!i;break}}if(o<0)break;t.push(o),r=o,i=s}}return t}mouthAt(e,t){let n=this.lines[e],[r,i]=this.heading({line:e,s:t?n.len:0,dir:t?-1:1}),a=new Set;for(let e of n.ends[t]){let t=this.lines[e.line];if(e.s>3&&e.s<t.len-3)continue;let[n,o]=this.heading({line:e.line,s:e.s<3?0:t.len,dir:e.s<3?1:-1});n*r+o*i<-.7&&a.add(e.line)}let o=Math.min(40,n.len/2);for(let r=0;r<=o;r++){let[i,o]=this.point(e,t?n.len-r:r),s=!0;if(this.each(i,o,25,(t,r)=>{let c=this.lines[t];s&&t!==e&&!c.tunnel&&c.drive&&!a.has(t)&&this.project(t,r,i,o).d<c.w/2+n.w/2+.5&&(s=!1)}),s)return r}return 0}railSides(e){this.lines.forEach((t,n)=>{if(!t.tram)return;let r=Math.max(1,Math.round(t.len/Ru)),i=new Int8Array(r);t.railWay=i;let a=e.get(n);if(a){i.fill(a);return}for(let e=0;e<r;e++){let a=(e+.5)*t.len/r,[o,s]=this.point(n,a),[c,l]=this.heading({line:n,s:a,dir:1}),u=!1,d=!1;this.each(o,s,Bu,(e,t)=>{let r=this.lines[e];if(!r.tram)return;let i=this.project(e,t,o,s);if(e===n&&Math.abs(i.s-a)<30||i.d<zu||i.d>Bu)return;let f=i.x-o,p=i.y-s;if(Math.abs(f*c+p*l)>1.5)return;let[m,h]=r.pts[t],[g,_]=r.pts[t+1];Math.abs((g-m)*c+(_-h)*l)/(Math.hypot(g-m,_-h)||1)<Vu||(c*p-l*f>0?u=!0:d=!0)}),u!==d&&(i[e]=(u?1:-1)*(this.leftHand?-1:1))}let o=i.reduce((e,t)=>e+ +!!t,0);for(let e=0;e<r;){let n=e;for(;n<r&&i[n]===i[e];)n++;i[e]&&(n-e)*(t.len/r)<Hu&&(o<r*.8||n-e<o)&&i.fill(0,e,n),e=n}let s=Math.ceil(Uu/Ru),c=-1;for(let e=0;e<r;e++)i[e]&&(c>=0&&e-c>1&&e-c-1<=s&&i[c]===i[e]&&i.fill(i[e],c+1,e),c=e)})}railWay(e,t){let n=this.lines[e],r=n.railWay;return r?r[Math.max(0,Math.min(r.length-1,Math.floor(t/n.len*r.length)))]:0}railMay(e){let t=this.lines[e.line];for(let n=0;n<=60;n+=Ru){let r=e.s+e.dir*n;if(r<0||r>t.len)break;let i=this.railWay(e.line,r);if(i)return i===e.dir}return!0}otherTrack(e,t){let n=this.railWay(e,t);if(!n)return null;let[r,i]=this.point(e,t),[a,o]=this.heading({line:e,s:t,dir:n}),s=null,c=1/0;return this.each(r,i,9.5,(n,l)=>{let u=this.lines[n];if(!u.tram||u.short)return;let d=this.project(n,l,r,i);if(n===e&&Math.abs(d.s-t)<30||d.d<zu||d.d>9.5||d.d>=c)return;let f=this.railWay(n,d.s);if(!f)return;let[p,m]=this.heading({line:n,s:d.s,dir:f});p*a+m*o>-.8||(s={line:n,s:d.s,dir:f},c=d.d)}),s}markShort(){let e=this.lines.map((e,t)=>t),t=t=>{for(;e[t]!==t;)t=e[t]=e[e[t]];return t},n=(e,t)=>e.train&&t.train||e.tram&&t.tram;this.lines.forEach((r,i)=>{if(r.train||r.tram){for(let a of[0,1]){let[o,s]=this.heading({line:i,s:a?r.len:0,dir:a?1:-1});for(let c of r.ends[a]){let a=this.lines[c.line];if(!n(r,a))continue;let[l,u]=this.heading({line:c.line,s:c.s,dir:1}),d=o*l+s*u;(a.len-c.s>4&&d>-.5||c.s>4&&-d>-.5)&&(e[t(i)]=t(c.line))}}for(let a of r.joins){let o=this.lines[a.line];if(!n(r,o)||a.s<1||a.s>r.len-1||a.s2<1||a.s2>o.len-1)continue;let[s,c]=this.heading({line:i,s:a.s,dir:1}),[l,u]=this.heading({line:a.line,s:a.s2,dir:1});Math.abs(s*l+c*u)>.7&&(e[t(i)]=t(a.line))}}});let r=new Map;this.lines.forEach((e,n)=>{(e.train||e.tram)&&r.set(t(n),(r.get(t(n))??0)+e.len)});for(let[e,n]of this.lines.entries())(n.train||n.tram)&&(n.short=(r.get(t(e))??0)<(n.funicular?Iu:n.train?Pu:Fu),n.piece=t(e))}connect(){this.lines.forEach((e,t)=>{for(let n of[0,1]){let r=n===0?e.pts[0]:e.pts[e.pts.length-1],i=new Map;this.each(r[0],r[1],Nu,(e,n)=>{if(e===t)return;let a=this.project(e,n,r[0],r[1]);if(a.d>Nu)return;let o=i.get(e);(!o||a.d<o.d)&&i.set(e,a)});for(let r of i.values()){let i=this.lines[r.line];e.tunnel!==i.tunnel&&r.s>3&&r.s<i.len-3||(e.ends[n].push({line:r.line,s:r.s}),r.s>3&&r.s<i.len-3&&i.joins.push({s:r.s,line:t,s2:n===0?0:e.len}))}}}),this.cross();for(let e of this.lines)e.joins.sort((e,t)=>e.s-t.s)}cross(){let e=new Set,t=this.lines.length;for(let n of this.cells.values())for(let r=0;r<n.length;r++)for(let i=r+1;i<n.length;i++){let a=this.segLine[n[r]],o=this.segLine[n[i]];if(a===o)continue;let s=this.lines[a],c=this.lines[o];if(s.bridge!==c.bridge||s.tunnel!==c.tunnel)continue;let l=this.segIdx[n[r]],u=this.segIdx[n[i]],[d,f]=s.pts[l],[p,m]=s.pts[l+1],[h,g]=c.pts[u],[_,v]=c.pts[u+1],y=(p-d)*(v-g)-(m-f)*(_-h);if(Math.abs(y)<1e-9)continue;let b=((h-d)*(v-g)-(g-f)*(_-h))/y,x=((h-d)*(m-f)-(g-f)*(p-d))/y;if(b<0||b>1||x<0||x>1)continue;let S=s.cum[l]+(s.cum[l+1]-s.cum[l])*b,C=c.cum[u]+(c.cum[u+1]-c.cum[u])*x,w=(a*t+o)*4096+Math.round(S/2);e.has(w)||(e.add(w),s.joins.push({s:S,line:o,s2:C}),c.joins.push({s:C,line:a,s2:S}))}}each(e,t,n,r){let i=Math.floor((e-n)/ju),a=Math.floor((e+n)/ju),o=Math.floor((t-n)/ju),s=Math.floor((t+n)/ju);for(let e=o;e<=s;e++)for(let t=i;t<=a;t++){let n=this.cells.get(qu(t,e));if(n)for(let e of n)r(this.segLine[e],this.segIdx[e])}}project(e,t,n,r){let i=this.lines[e],[a,o]=i.pts[t],[s,c]=i.pts[t+1],l=s-a,u=c-o,d=l*l+u*u,f=d>0?Math.max(0,Math.min(1,((n-a)*l+(r-o)*u)/d)):0,p=a+l*f,m=o+u*f;return{line:e,s:i.cum[t]+Math.sqrt(d)*f,d:Math.hypot(n-p,r-m),x:p,y:m}}nearestAlong(e,t,n,r,i,a){let o=null,s=1/0;return this.each(e,t,n,(c,l)=>{let u=this.lines[c];if(!u[r]||u.short||u.tunnel)return;let d=this.project(c,l,e,t);if(d.d>n)return;let[f,p]=u.pts[l],[m,h]=u.pts[l+1],g=Math.hypot(m-f,h-p)||1,_=d.d+12*(1-Math.abs(((m-f)*i+(h-p)*a)/g));_<s&&(s=_,o=d)}),o}nearest(e,t,n,r=`any`,i=!1,a=!1){let o=null;return this.each(e,t,n,(s,c)=>{let l=this.lines[s];if(l.tunnel!==a||r!==`any`&&!l[r]||i&&l.short)return;let u=this.project(s,c,e,t);u.d<=n&&(!o||u.d<o.d)&&(o=u)}),o}get streetKm(){let e=0;for(let t of this.trafficLines){let n=this.lines[t].pts;for(let t=1;t<n.length;t++)e+=Zu(n[t-1],n[t],this.half)}return e/1e3}get hasTrams(){return this.tramLines.length>0}get hasTrains(){return this.trainLines.reduce((e,t)=>e+this.lines[t].len,0)>400}crossesApart(e,t,n=`drive`){let r=new Map;this.each(e,t,20,(i,a)=>{let o=this.lines[i];if(!o[n]&&!o.tram&&!o.train||o.tunnel)return;let s=this.project(i,a,e,t),c=r.get(i);if(c&&c.d<=s.d)return;let[l,u]=o.pts[a],[d,f]=o.pts[a+1],p=Math.hypot(d-l,f-u)||1;r.set(i,{d:s.d,hx:(d-l)/p,hy:(f-u)/p})});let i=[],a=[];for(let[e,t]of r){let r=this.lines[e];(r.tram||r.train)&&t.d<=Mu?i.push({up:r.bridge,...t}):r[n]&&t.d<=r.w/2+1.5&&a.push({up:r.bridge,...t})}if(!i.length||!a.length)return!1;let o=i[0].up,s=a[0].up;return o===s||i.some(e=>e.up!==o)||a.some(e=>e.up!==s)?!1:i.every(e=>a.every(t=>Math.abs(e.hx*t.hx+e.hy*t.hy)<.9))}onRoad(e,t){let n=!1;return this.each(e,t,12,(r,i)=>{if(n)return;let a=this.lines[r];a.tunnel||this.project(r,i,e,t).d<=a.w/2+2.5&&(n=!0)}),n}point(e,t){let n=this.lines[e],r=Ju(n,t),i=n.pts[r],a=n.pts[r+1],o=(t-n.cum[r])/Math.max(1e-6,n.cum[r+1]-n.cum[r]);return[i[0]+(a[0]-i[0])*o,i[1]+(a[1]-i[1])*o]}heading(e){let t=this.lines[e.line],n=Ju(t,e.s),r=t.pts[n],i=t.pts[n+1],a=Math.hypot(i[0]-r[0],i[1]-r[1])||1;return[(i[0]-r[0])/a*e.dir,(i[1]-r[1])/a*e.dir]}lanePoint(e,t){let[n,r]=this.point(e.line,e.s),[i,a]=this.heading(e);return[n+a*t,r-i*t]}optionsAt(e,t){let n=this.lines[e.line];if(!n[t])return[];let r=[];return n.len-e.s>4&&r.push({line:e.line,s:e.s,dir:1}),e.s>4&&r.push({line:e.line,s:e.s,dir:-1}),r}advance(e,t,n,r){let i=this.lines[e.line],a=e.s,o=e.s+e.dir*t;for(let t of i.joins)if(e.dir>0?t.s>a&&t.s<=o:t.s<a&&t.s>=o){let i=this.optionsAt({line:t.line,s:t.s2},n);if(!i.length)continue;let a=r(i,e);if(a){Object.assign(e,a);return}}if(o>=0&&o<=i.len){e.s=o;return}let s=i.ends[+(e.dir>0)].flatMap(e=>this.optionsAt(e,n)),c=s.length?r(s,null):null;c?Object.assign(e,c):(e.s=Math.max(0,Math.min(i.len,o)),e.dir=e.dir>0?-1:1)}randomPlace(e,t,n,r,i,a=Math.random){let o=e===`traffic`?this.trafficLines:e===`walk`?this.walkLines:e===`tram`?this.tramLines:e===`train`?this.trainLines:this.driveLines;if(!o.length)return null;let s=this.half-25;for(let c=0;c<60;c++){let c=null;if(i<700){let o=a()*Math.PI*2,s=r+a()*(i-r),l=this.nearest(t+Math.cos(o)*s,n+Math.sin(o)*s,40,e,e===`tram`||e===`train`);l&&(c={line:l.line,s:l.s,dir:a()<.5?1:-1})}else{let e=o[Math.floor(a()*o.length)];c={line:e,s:a()*this.lines[e].len,dir:a()<.5?1:-1}}if(!c)continue;let[l,u]=this.point(c.line,c.s),d=Math.hypot(l-t,u-n);if(!(d<r||d>i||Math.abs(l)>s||Math.abs(u)>s))return c}return null}};function qu(e,t){return(e+4096)*8192+(t+4096)}function Ju(e,t){let n=0,r=e.pts.length-2;for(;n<r&&e.cum[n+1]<t;)n++;return n}function Yu(e,t=1){return e.oneway&&e.oneway===t?e.w<5?.7:Math.min(1.8,e.w*.15):e.oneway?e.w<5?1.2:Math.max(1.5,Math.min(3.2,e.w*.25)):e.w<5?.7:Math.min(3.2,e.w*.25)}function Xu(e,t){return!e.oneway||e.oneway===t}function Zu(e,t,n){let r=t[0]-e[0],i=t[1]-e[1],a=0,o=1;for(let[t,s]of[[-r,e[0]+n],[r,n-e[0]],[-i,e[1]+n],[i,n-e[1]]])if(t===0){if(s<0)return 0}else{let e=s/t;t<0?a=Math.max(a,e):o=Math.min(o,e)}return o>a?(o-a)*Math.hypot(r,i):0}var Qu=Math.PI/180;function $u(e){let t=e.lat*Qu,n=111132.92-559.82*Math.cos(2*t)+1.175*Math.cos(4*t),r=111412.84*Math.cos(t)-93.5*Math.cos(3*t);return{center:e,mPerDegLat:n,mPerDegLon:r,toLocal(t,i){return[(t-e.lon)*r,(i-e.lat)*n]},toLngLat(t,i){return{lon:e.lon+t/r,lat:e.lat+i/n}}}}function ed(e,t,n){let r=2**n,i=(e+180)/360*r,a=t*Qu;return[i,(1-Math.log(Math.tan(a)+1/Math.cos(a))/Math.PI)/2*r]}function td(e,t){return 156543.03392*Math.cos(e*Qu)/2**t}function nd(e){e.endsWith(`/`)||e+``}var rd=`drive-it-3d-map-v1`,id=`tiles`;function ad(e){return new Promise((t,n)=>{e.onsuccess=()=>t(e.result),e.onerror=()=>n(e.error)})}async function od(){if(typeof indexedDB>`u`)return null;let e=indexedDB.open(rd,1);e.onupgradeneeded=()=>e.result.createObjectStore(id);let t=await new Promise((t,n)=>{let r=!1;e.onsuccess=()=>{r?e.result.close():t(e.result)},e.onerror=()=>n(e.error),e.onblocked=()=>{r=!0,t(null)}});if(!t)return null;let n=e=>t.transaction(id,e).objectStore(id);return{async match(e){let t=await ad(n(`readonly`).get(e));return t?new Response(t.body,{headers:{"content-type":t.type}}):void 0},async put(e,t){let r=await t.arrayBuffer();await ad(n(`readwrite`).put({body:r,type:t.headers.get(`content-type`)??``},e))},async keys(){return ad(n(`readonly`).getAllKeys())},async clear(){await ad(n(`readwrite`).clear())}}}var sd=null;function cd(){return sd??=(async()=>{if(typeof caches<`u`)try{return await caches.open(rd)}catch{}try{return await od()}catch{return null}})(),sd}async function ld(e,t={}){t.signal?.throwIfAborted();let n=await cd();if(t.signal?.throwIfAborted(),n){let r;try{r=await n.match(e)}catch{}if(t.signal?.throwIfAborted(),r)return r}let r=await fetch(e,t);if(n&&r.ok)try{await n.put(e,r.clone())}catch{}return t.signal?.throwIfAborted(),r}var ud=[137,80,78,71,13,10,26,10];async function dd(e){if(e.length<33||ud.some((t,n)=>e[n]!==t))throw Error(`not a PNG`);let t=new DataView(e.buffer,e.byteOffset,e.byteLength),n=0,r=0,i=0,a=[],o=0;for(let s=8;s+8<=e.length;){let c=t.getUint32(s),l=String.fromCharCode(e[s+4],e[s+5],e[s+6],e[s+7]),u=e.subarray(s+8,s+8+c);if(l===`IHDR`){n=t.getUint32(s+8),r=t.getUint32(s+12);let[e,a,,,o]=u.subarray(8,13);if(e!==8||o!==0||a!==0&&a!==2&&a!==6)throw Error(`unsupported PNG (depth ${e}, colour type ${a}, interlace ${o})`);i=a===0?1:a===2?3:4}else if(l===`IDAT`)a.push(u),o+=u.length;else if(l===`IEND`)break;s+=12+c}if(!n||!r||!i||!o)throw Error(`incomplete PNG`);let s=new Uint8Array(o),c=0;for(let e of a)s.set(e,c),c+=e.length;let l=new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new DecompressionStream(`deflate`))).arrayBuffer()),u=n*i;if(l.length<r*(u+1))throw Error(`truncated PNG data`);let d=new Uint8Array(r*u);for(let e=0;e<r;e++){let t=l[e*(u+1)],n=e*(u+1)+1,r=e*u,a=r-u;for(let o=0;o<u;o++){let s=l[n+o],c=o>=i?d[r+o-i]:0,u=e>0?d[a+o]:0,f=e>0&&o>=i?d[a+o-i]:0,p;switch(t){case 0:p=s;break;case 1:p=s+c;break;case 2:p=s+u;break;case 3:p=s+(c+u>>1);break;case 4:{let e=Math.abs(u-f),t=Math.abs(c-f),n=Math.abs(c+u-2*f);p=s+(e<=t&&e<=n?c:t<=n?u:f);break}default:throw Error(`bad PNG filter ${t}`)}d[r+o]=p&255}}return{width:n,height:r,channels:i,data:d}}var fd=`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png`,pd=256,md=14,hd=9;function gd(e,t,n){return e*256+t+n/256-32768}function _d(e,t,n){let r=t/(n-1),i=Math.ceil(Math.log2(156543.03392*Math.cos(e*Math.PI/180)/r));return Math.max(hd,Math.min(md,i))}function vd(e,t,n){let r=e.sizeM/2,i=e.sizeM/(e.n-1),a=(t+r)/i,o=(n+r)/i;a=Math.max(0,Math.min(e.n-1.000001,a)),o=Math.max(0,Math.min(e.n-1.000001,o));let s=Math.floor(a),c=Math.floor(o),l=a-s,u=o-c,d=e.n,f=e.elev[c*d+s],p=e.elev[c*d+s+1],m=e.elev[(c+1)*d+s],h=e.elev[(c+1)*d+s+1];return(f*(1-l)+p*l)*(1-u)+(m*(1-l)+h*l)*u}function yd(e,t,n){let r=new Uint8Array(e.length),i=[],a=[],o=[],s=0;for(let c=0;c<e.length;c++){if(r[c]||!(e[c]<-40))continue;a.length=0,o.length=0;let l=!1;for(i.push(c),r[c]=1;i.length;){let s=i.pop();a.push(s);let c=s%t,u=(s-c)/t;(c===0||u===0||c===t-1||u===n-1)&&(l=!0);for(let a=-1;a<=1;a++)for(let s=-1;s<=1;s++){let l=c+s,d=u+a;if(!s&&!a||l<0||d<0||l>=t||d>=n)continue;let f=d*t+l;e[f]<-40?r[f]||(r[f]=1,i.push(f)):o.push(e[f])}}if(l||a.length>4096||!o.length)continue;o.sort((e,t)=>e-t);let u=o[o.length>>1];if(!(u<-20)){for(let t of a)e[t]=u;s+=a.length}}return s}function bd(e,t,n,r){let i=$u(t),a=e.cols*pd,o=e.rows*pd,s=new Float32Array(r*r),c=n/2,l=n/(r-1),u=1/0,d=-1/0;for(let t=0;t<r;t++){let n=-c+t*l;for(let f=0;f<r;f++){let p=-c+f*l,m=i.toLngLat(p,n),[h,g]=ed(m.lon,m.lat,e.z),_=(h-e.tx0)*pd-.5,v=(g-e.ty0)*pd-.5;_=Math.max(0,Math.min(a-1.000001,_)),v=Math.max(0,Math.min(o-1.000001,v));let y=Math.floor(_),b=Math.floor(v),x=_-y,S=v-b,C=e.data,w=C[b*a+y],T=C[b*a+y+1],E=C[(b+1)*a+y],D=C[(b+1)*a+y+1],O=(w*(1-x)+T*x)*(1-S)+(E*(1-x)+D*x)*S;O<-30&&(O=-30),s[t*r+f]=O,O<u&&(u=O),O>d&&(d=O)}}return{n:r,sizeM:n,elev:s,min:u,max:d,zoom:e.z}}async function xd(e){if(typeof DecompressionStream<`u`)try{let t=await dd(new Uint8Array(await e.arrayBuffer()));if(t.width===pd&&t.height===pd)return Sd(t.data,t.channels)}catch(e){console.warn(`terrain tile: falling back to canvas decoding`,e)}let t=await createImageBitmap(e,{premultiplyAlpha:`none`,colorSpaceConversion:`none`}),n=(typeof OffscreenCanvas<`u`?new OffscreenCanvas(pd,pd):Object.assign(document.createElement(`canvas`),{width:pd,height:pd})).getContext(`2d`,{willReadFrequently:!0});if(!n)throw Error(`2D canvas unavailable`);return n.drawImage(t,0,0),t.close?.(),Sd(n.getImageData(0,0,pd,pd).data,4)}function Sd(e,t){let n=new Float32Array(pd*pd);for(let r=0,i=0;r<n.length;r++,i+=t)n[r]=gd(e[i],e[i+1],e[i+2]);return n}async function Cd(e,t,n,r){let i=2**e,a=(t%i+i)%i,o=fd.replace(`{z}`,String(e)).replace(`{x}`,String(a)).replace(`{y}`,String(n)),s;for(let t=0;t<2;t++)try{let t=await ld(o,{signal:r,mode:`cors`});if(!t.ok)throw Error(`terrain tile ${e}/${a}/${n}: HTTP ${t.status}`);return await xd(await t.blob())}catch(e){if(r?.aborted)throw e;s=e}throw s}async function wd(e,t,n,r){let i=_d(e.lat,t,n),a=$u(e),o=td(e.lat,i)*2,s=t/2+o,c=a.toLngLat(-s,s),l=a.toLngLat(s,-s),[u,d]=ed(c.lon,c.lat,i),[f,p]=ed(l.lon,l.lat,i),m=Math.floor(u),h=Math.floor(d),g=Math.floor(f)-m+1,_=Math.floor(p)-h+1,v=g*pd,y=new Float32Array(v*_*pd),b=[];for(let e=0;e<_;e++)for(let t=0;t<g;t++)b.push(Cd(i,m+t,h+e,r).then(n=>{for(let r=0;r<pd;r++)y.set(n.subarray(r*pd,(r+1)*pd),(e*pd+r)*v+t*pd)}));return await Promise.all(b),yd(y,v,_*pd),bd({z:i,tx0:m,ty0:h,cols:g,rows:_,data:y},e,t,n)}function Td(e){return e<=60?5:e<=250?10:20}function Ed(e,t){this.x=e,this.y=t}Ed.prototype={clone(){return new Ed(this.x,this.y)},add(e){return this.clone()._add(e)},sub(e){return this.clone()._sub(e)},multByPoint(e){return this.clone()._multByPoint(e)},divByPoint(e){return this.clone()._divByPoint(e)},mult(e){return this.clone()._mult(e)},div(e){return this.clone()._div(e)},rotate(e){return this.clone()._rotate(e)},rotateAround(e,t){return this.clone()._rotateAround(e,t)},matMult(e){return this.clone()._matMult(e)},unit(){return this.clone()._unit()},perp(){return this.clone()._perp()},round(){return this.clone()._round()},mag(){return Math.sqrt(this.x*this.x+this.y*this.y)},equals(e){return this.x===e.x&&this.y===e.y},dist(e){return Math.sqrt(this.distSqr(e))},distSqr(e){let t=e.x-this.x,n=e.y-this.y;return t*t+n*n},angle(){return Math.atan2(this.y,this.x)},angleTo(e){return Math.atan2(this.y-e.y,this.x-e.x)},angleWith(e){return this.angleWithSep(e.x,e.y)},angleWithSep(e,t){return Math.atan2(this.x*t-this.y*e,this.x*e+this.y*t)},_matMult(e){let t=e[0]*this.x+e[1]*this.y,n=e[2]*this.x+e[3]*this.y;return this.x=t,this.y=n,this},_add(e){return this.x+=e.x,this.y+=e.y,this},_sub(e){return this.x-=e.x,this.y-=e.y,this},_mult(e){return this.x*=e,this.y*=e,this},_div(e){return this.x/=e,this.y/=e,this},_multByPoint(e){return this.x*=e.x,this.y*=e.y,this},_divByPoint(e){return this.x/=e.x,this.y/=e.y,this},_unit(){return this._div(this.mag()),this},_perp(){let e=this.y;return this.y=this.x,this.x=-e,this},_rotate(e){let t=Math.cos(e),n=Math.sin(e),r=t*this.x-n*this.y,i=n*this.x+t*this.y;return this.x=r,this.y=i,this},_rotateAround(e,t){let n=Math.cos(e),r=Math.sin(e),i=t.x+n*(this.x-t.x)-r*(this.y-t.y),a=t.y+r*(this.x-t.x)+n*(this.y-t.y);return this.x=i,this.y=a,this},_round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this},constructor:Ed},Ed.convert=function(e){if(e instanceof Ed)return e;if(Array.isArray(e))return new Ed(+e[0],+e[1]);if(e.x!==void 0&&e.y!==void 0)return new Ed(+e.x,+e.y);throw Error(`Expected [x, y] or {x, y} point format`)};var Dd=class{constructor(e,t,n,r,i){this.properties={},this.extent=n,this.type=0,this.id=void 0,this._pbf=e,this._geometry=-1,this._keys=r,this._values=i,e.readFields(Od,this,t)}loadGeometry(){let e=this._pbf;e.pos=this._geometry;let t=e.readVarint()+e.pos,n=[],r,i=1,a=0,o=0,s=0;for(;e.pos<t;){if(a<=0){let t=e.readVarint();i=t&7,a=t>>3}if(a--,i===1||i===2)o+=e.readSVarint(),s+=e.readSVarint(),i===1&&(r&&n.push(r),r=[]),r&&r.push(new Ed(o,s));else if(i===7)r&&r.push(r[0].clone());else throw Error(`unknown command ${i}`)}return r&&n.push(r),n}bbox(){let e=this._pbf;e.pos=this._geometry;let t=e.readVarint()+e.pos,n=1,r=0,i=0,a=0,o=1/0,s=-1/0,c=1/0,l=-1/0;for(;e.pos<t;){if(r<=0){let t=e.readVarint();n=t&7,r=t>>3}if(r--,n===1||n===2)i+=e.readSVarint(),a+=e.readSVarint(),i<o&&(o=i),i>s&&(s=i),a<c&&(c=a),a>l&&(l=a);else if(n!==7)throw Error(`unknown command ${n}`)}return[o,c,s,l]}toGeoJSON(e,t,n){let r=this.extent*2**n,i=this.extent*e,a=this.extent*t,o=this.loadGeometry();function s(e){return[(e.x+i)*360/r-180,360/Math.PI*Math.atan(Math.exp((1-(e.y+a)*2/r)*Math.PI))-90]}function c(e){return e.map(s)}let l;if(this.type===1){let e=[];for(let t of o)e.push(t[0]);let t=c(e);l=e.length===1?{type:`Point`,coordinates:t[0]}:{type:`MultiPoint`,coordinates:t}}else if(this.type===2){let e=o.map(c);l=e.length===1?{type:`LineString`,coordinates:e[0]}:{type:`MultiLineString`,coordinates:e}}else if(this.type===3){let e=Ad(o),t=[];for(let n of e)t.push(n.map(c));l=t.length===1?{type:`Polygon`,coordinates:t[0]}:{type:`MultiPolygon`,coordinates:t}}else throw Error(`unknown feature type`);let u={type:`Feature`,geometry:l,properties:this.properties};return this.id!=null&&(u.id=this.id),u}};Dd.types=[`Unknown`,`Point`,`LineString`,`Polygon`];function Od(e,t,n){e===1?t.id=n.readVarint():e===2?kd(n,t):e===3?t.type=n.readVarint():e===4&&(t._geometry=n.pos)}function kd(e,t){let n=e.readVarint()+e.pos;for(;e.pos<n;){let n=t._keys[e.readVarint()],r=t._values[e.readVarint()];t.properties[n]=r}}function Ad(e){let t=e.length;if(t<=1)return[e];let n=[],r,i;for(let a=0;a<t;a++){let t=jd(e[a]);t!==0&&(i===void 0&&(i=t<0),i===t<0?(r&&n.push(r),r=[e[a]]):r&&r.push(e[a]))}return r&&n.push(r),n}function jd(e){let t=0;for(let n=0,r=e.length,i=r-1,a,o;n<r;i=n++)a=e[n],o=e[i],t+=(o.x-a.x)*(a.y+o.y);return t}var Md=class{constructor(e,t){this.version=1,this.name=``,this.extent=4096,this.length=0,this._pbf=e,this._keys=[],this._values=[],this._features=[],e.readFields(Nd,this,t),this.length=this._features.length}feature(e){if(e<0||e>=this._features.length)throw Error(`feature index out of bounds`);this._pbf.pos=this._features[e];let t=this._pbf.readVarint()+this._pbf.pos;return new Dd(this._pbf,t,this.extent,this._keys,this._values)}};function Nd(e,t,n){e===15?t.version=n.readVarint():e===1?t.name=n.readString():e===5?t.extent=n.readVarint():e===2?t._features.push(n.pos):e===3?t._keys.push(n.readString()):e===4&&t._values.push(Pd(n))}function Pd(e){let t=null,n=e.readVarint()+e.pos;for(;e.pos<n;){let n=e.readVarint()>>3;t=n===1?e.readString():n===2?e.readFloat():n===3?e.readDouble():n===4?e.readVarint64():n===5?e.readVarint():n===6?e.readSVarint():n===7?e.readBoolean():null}return t}var Fd=class{constructor(e,t){this.layers=e.readFields(Id,{},t)}};function Id(e,t,n){if(e===3){let e=new Md(n,n.readVarint()+n.pos);e.length&&(t[e.name]=e)}}var Ld=4294967296,Rd=1/Ld,zd=12,Bd=typeof TextDecoder>`u`?null:new TextDecoder(`utf-8`),Vd=0,Hd=1,Ud=2,Wd=5,Gd=class{constructor(e=new Uint8Array(16)){this.buf=ArrayBuffer.isView(e)?e:new Uint8Array(e),this.dataView=new DataView(this.buf.buffer),this.pos=0,this.type=0,this.length=this.buf.length}readFields(e,t,n=this.length){for(;this.pos<n;){let n=this.readVarint(),r=n>>3,i=this.pos;this.type=n&7,e(r,t,this),this.pos===i&&this.skip(n)}return t}readMessage(e,t){return this.readFields(e,t,this.readVarint()+this.pos)}readFixed32(){let e=this.dataView.getUint32(this.pos,!0);return this.pos+=4,e}readSFixed32(){let e=this.dataView.getInt32(this.pos,!0);return this.pos+=4,e}readFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getUint32(this.pos+4,!0)*Ld;return this.pos+=8,e}readSFixed64(){let e=this.dataView.getUint32(this.pos,!0)+this.dataView.getInt32(this.pos+4,!0)*Ld;return this.pos+=8,e}readFloat(){let e=this.dataView.getFloat32(this.pos,!0);return this.pos+=4,e}readDouble(){let e=this.dataView.getFloat64(this.pos,!0);return this.pos+=8,e}readVarint(e){let t=this.buf,n,r;return r=t[this.pos++],n=r&127,r<128||(r=t[this.pos++],n|=(r&127)<<7,r<128)||(r=t[this.pos++],n|=(r&127)<<14,r<128)||(r=t[this.pos++],n|=(r&127)<<21,r<128)?n:(r=t[this.pos],n|=(r&15)<<28,Kd(n,e,this))}readVarint64(){return this.readVarint(!0)}readSVarint(){let e=this.readVarint();return e%2==1?(e+1)/-2:e/2}readBoolean(){return!!this.readVarint()}readString(){let e=this.readVarint()+this.pos,t=this.pos;return this.pos=e,e-t>=zd&&Bd?Bd.decode(this.buf.subarray(t,e)):cf(this.buf,t,e)}readBytes(){let e=this.readVarint()+this.pos,t=this.buf.subarray(this.pos,e);return this.pos=e,t}readPackedVarint(e=[],t){let n=this.readPackedEnd();for(;this.pos<n;)e.push(this.readVarint(t));return e}readPackedSVarint(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSVarint());return e}readPackedBoolean(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readBoolean());return e}readPackedFloat(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFloat());return e}readPackedDouble(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readDouble());return e}readPackedFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed32());return e}readPackedSFixed32(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed32());return e}readPackedFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readFixed64());return e}readPackedSFixed64(e=[]){let t=this.readPackedEnd();for(;this.pos<t;)e.push(this.readSFixed64());return e}readPackedEnd(){return this.type===Ud?this.readVarint()+this.pos:this.pos+1}skip(e){let t=e&7;if(t===Vd)for(;this.buf[this.pos++]>127;);else if(t===Ud)this.pos=this.readVarint()+this.pos;else if(t===Wd)this.pos+=4;else if(t===Hd)this.pos+=8;else throw Error(`Unimplemented type: ${t}`)}writeTag(e,t){this.writeVarint(e<<3|t)}realloc(e){let t=this.length||16;for(;t<this.pos+e;)t*=2;if(t!==this.length){let e=new Uint8Array(t);e.set(this.buf),this.buf=e,this.dataView=new DataView(e.buffer),this.length=t}}finish(){return this.length=this.pos,this.pos=0,this.buf.subarray(0,this.length)}writeFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeSFixed32(e){this.realloc(4),this.dataView.setInt32(this.pos,e,!0),this.pos+=4}writeFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*Rd),!0),this.pos+=8}writeSFixed64(e){this.realloc(8),this.dataView.setInt32(this.pos,e&-1,!0),this.dataView.setInt32(this.pos+4,Math.floor(e*Rd),!0),this.pos+=8}writeVarint(e){e=+e||0,e>268435455||e<0?Jd(e,this):(this.realloc(4),this.buf[this.pos++]=e&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=(e>>>=7)&127|(e>127?128:0),e<=127||(this.buf[this.pos++]=e>>>7&127))))}writeSVarint(e){this.writeVarint(e<0?-e*2-1:e*2)}writeBoolean(e){this.writeVarint(+e)}writeString(e){e=String(e),this.realloc(e.length*4),this.pos++;let t=this.pos;this.pos=lf(this.buf,e,this.pos);let n=this.pos-t;n>=128&&Zd(t,n,this),this.pos=t-1,this.writeVarint(n),this.pos+=n}writeFloat(e){this.realloc(4),this.dataView.setFloat32(this.pos,e,!0),this.pos+=4}writeDouble(e){this.realloc(8),this.dataView.setFloat64(this.pos,e,!0),this.pos+=8}writeBytes(e){let t=e.length;this.writeVarint(t),this.realloc(t);for(let n=0;n<t;n++)this.buf[this.pos++]=e[n]}writeRawMessage(e,t){this.pos++;let n=this.pos;e(t,this);let r=this.pos-n;r>=128&&Zd(n,r,this),this.pos=n-1,this.writeVarint(r),this.pos+=r}writeMessage(e,t,n){this.writeTag(e,Ud),this.writeRawMessage(t,n)}writePackedVarint(e,t){t.length&&this.writeMessage(e,Qd,t)}writePackedSVarint(e,t){t.length&&this.writeMessage(e,$d,t)}writePackedBoolean(e,t){t.length&&this.writeMessage(e,nf,t)}writePackedFloat(e,t){t.length&&this.writeMessage(e,ef,t)}writePackedDouble(e,t){t.length&&this.writeMessage(e,tf,t)}writePackedFixed32(e,t){t.length&&this.writeMessage(e,rf,t)}writePackedSFixed32(e,t){t.length&&this.writeMessage(e,af,t)}writePackedFixed64(e,t){t.length&&this.writeMessage(e,of,t)}writePackedSFixed64(e,t){t.length&&this.writeMessage(e,sf,t)}writeBytesField(e,t){this.writeTag(e,Ud),this.writeBytes(t)}writeFixed32Field(e,t){this.writeTag(e,Wd),this.writeFixed32(t)}writeSFixed32Field(e,t){this.writeTag(e,Wd),this.writeSFixed32(t)}writeFixed64Field(e,t){this.writeTag(e,Hd),this.writeFixed64(t)}writeSFixed64Field(e,t){this.writeTag(e,Hd),this.writeSFixed64(t)}writeVarintField(e,t){this.writeTag(e,Vd),this.writeVarint(t)}writeSVarintField(e,t){this.writeTag(e,Vd),this.writeSVarint(t)}writeStringField(e,t){this.writeTag(e,Ud),this.writeString(t)}writeFloatField(e,t){this.writeTag(e,Wd),this.writeFloat(t)}writeDoubleField(e,t){this.writeTag(e,Hd),this.writeDouble(t)}writeBooleanField(e,t){this.writeVarintField(e,+t)}};function Kd(e,t,n){let r=n.buf,i,a;if(a=r[n.pos++],i=(a&112)>>4,a<128||(a=r[n.pos++],i|=(a&127)<<3,a<128)||(a=r[n.pos++],i|=(a&127)<<10,a<128)||(a=r[n.pos++],i|=(a&127)<<17,a<128)||(a=r[n.pos++],i|=(a&127)<<24,a<128)||(a=r[n.pos++],i|=(a&1)<<31,a<128))return qd(e,i,t);throw Error(`Expected varint not more than 10 bytes`)}function qd(e,t,n){return n?t*4294967296+(e>>>0):(t>>>0)*4294967296+(e>>>0)}function Jd(e,t){let n,r;if(e>=0?(n=e%4294967296|0,r=e/4294967296|0):(n=~(-e%4294967296),r=~(-e/4294967296),n^4294967295?n=n+1|0:(n=0,r=r+1|0)),e>=0x10000000000000000||e<-0x10000000000000000)throw Error(`Given varint doesn't fit into 10 bytes`);t.realloc(10),Yd(n,r,t),Xd(r,t)}function Yd(e,t,n){n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos++]=e&127|128,e>>>=7,n.buf[n.pos]=e&127}function Xd(e,t){let n=(e&7)<<4;t.buf[t.pos++]|=n|((e>>>=3)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127|((e>>>=7)?128:0),e&&(t.buf[t.pos++]=e&127)))))}function Zd(e,t,n){let r=t<=16383?1:t<=2097151?2:t<=268435455?3:Math.floor(Math.log(t)/(Math.LN2*7));n.realloc(r);for(let t=n.pos-1;t>=e;t--)n.buf[t+r]=n.buf[t]}function Qd(e,t){for(let n=0;n<e.length;n++)t.writeVarint(e[n])}function $d(e,t){for(let n=0;n<e.length;n++)t.writeSVarint(e[n])}function ef(e,t){for(let n=0;n<e.length;n++)t.writeFloat(e[n])}function tf(e,t){for(let n=0;n<e.length;n++)t.writeDouble(e[n])}function nf(e,t){for(let n=0;n<e.length;n++)t.writeBoolean(e[n])}function rf(e,t){for(let n=0;n<e.length;n++)t.writeFixed32(e[n])}function af(e,t){for(let n=0;n<e.length;n++)t.writeSFixed32(e[n])}function of(e,t){for(let n=0;n<e.length;n++)t.writeFixed64(e[n])}function sf(e,t){for(let n=0;n<e.length;n++)t.writeSFixed64(e[n])}function cf(e,t,n){let r=``,i=t;for(;i<n;){let t=e[i],a=null,o=t>239?4:t>223?3:t>191?2:1;if(i+o>n)break;let s,c,l;o===1?t<128&&(a=t):o===2?(s=e[i+1],(s&192)==128&&(a=(t&31)<<6|s&63,a<=127&&(a=null))):o===3?(s=e[i+1],c=e[i+2],(s&192)==128&&(c&192)==128&&(a=(t&15)<<12|(s&63)<<6|c&63,(a<=2047||a>=55296&&a<=57343)&&(a=null))):o===4&&(s=e[i+1],c=e[i+2],l=e[i+3],(s&192)==128&&(c&192)==128&&(l&192)==128&&(a=(t&15)<<18|(s&63)<<12|(c&63)<<6|l&63,(a<=65535||a>=1114112)&&(a=null))),a===null?(a=65533,o=1):a>65535&&(a-=65536,r+=String.fromCharCode(a>>>10&1023|55296),a=56320|a&1023),r+=String.fromCharCode(a),i+=o}return r}function lf(e,t,n){for(let r=0,i,a;r<t.length;r++){if(i=t.charCodeAt(r),i>55295&&i<57344){if(a){if(i<56320){e[n++]=239,e[n++]=191,e[n++]=189,a=i;continue}i=a-55296<<10|i-56320|65536,a=null}else{i>56319||r+1===t.length?(e[n++]=239,e[n++]=191,e[n++]=189):a=i;continue}}else a&&=(e[n++]=239,e[n++]=191,e[n++]=189,null);i<128?e[n++]=i:(i<2048?e[n++]=i>>6|192:(i<65536?e[n++]=i>>12|224:(e[n++]=i>>18|240,e[n++]=i>>12&63|128),e[n++]=i>>6&63|128),e[n++]=i&63|128)}return n}var uf=`your-place`,df=`kv`,ff=6048e5,pf=null;function mf(){return pf||(pf=new Promise(e=>{try{if(typeof indexedDB>`u`)return e(null);let t=indexedDB.open(uf,1);t.onupgradeneeded=()=>t.result.createObjectStore(df),t.onsuccess=()=>e(t.result),t.onerror=()=>e(null),t.onblocked=()=>e(null)}catch{e(null)}}),pf)}async function hf(e,t=ff){let n=await mf();return n?new Promise(r=>{try{let i=n.transaction(df,`readonly`).objectStore(df).get(e);i.onsuccess=()=>{let e=i.result;r(e&&Date.now()-e.t<t?e.v:null)},i.onerror=()=>r(null)}catch{r(null)}}):null}async function gf(e,t){let n=await mf();n&&await new Promise(r=>{try{let i=n.transaction(df,`readwrite`);i.objectStore(df).put({t:Date.now(),v:t},e),i.oncomplete=()=>r(),i.onerror=()=>r(),i.onabort=()=>r()}catch{r()}})}var _f=`https://tiles.openfreemap.org/planet`,vf=null;function yf(e){return vf??=(async()=>{let t=await hf(`ofm:template`,432e5);if(t)return t;let n;try{if(n=await fetch(_f,{signal:e}),!n.ok)throw Error(`Map tiles: HTTP ${n.status}`)}catch(t){let n=await hf(`ofm:template`,1/0);if(n&&!e?.aborted)return n;throw t}let r=(await n.json()).tiles?.[0];if(!r)throw Error(`Map tiles: no tile URL`);return gf(`ofm:template`,r),r})().catch(e=>{throw vf=null,e}),vf}function bf(e,t,n,r=0){let i=$u(e),a=t/2+r,o=i.toLngLat(-a,a),s=i.toLngLat(a,-a),[c,l]=ed(o.lon,o.lat,n),[u,d]=ed(s.lon,s.lat,n),f=[];for(let e=Math.floor(l);e<=Math.floor(d);e++)for(let t=Math.floor(c);t<=Math.floor(u);t++)f.push({z:n,x:t,y:e});return f}function xf(e){return new Fd(new Gd(e instanceof Uint8Array?e:new Uint8Array(e)))}async function Sf(e,t){let n=await yf(t);return Promise.all(e.map(async e=>{let r=2**e.z,i=(e.x%r+r)%r,a=n.replace(`{z}`,String(e.z)).replace(`{x}`,String(i)).replace(`{y}`,String(e.y)),o;for(let n=0;n<2;n++)try{let n=await ld(a,{signal:t});if(n.status===204||n.status===404)return{...e,tile:xf(new Uint8Array)};if(!n.ok)throw Error(`Map tile ${e.z}/${e.x}/${e.y}: HTTP ${n.status}`);return{...e,tile:xf(await n.arrayBuffer())}}catch(e){if(t?.aborted)throw e;o=e}throw o}))}async function Cf(e,t,n){let r=await Sf(bf(e,t,13),n),i=$u(e),a=[];for(let e of r){let t=e.tile.layers.transportation,n=wf(e,t?.extent??4096,i);Af(t,e=>{if(e.type!==2||Mf(e.properties.brunnel)===`tunnel`)return;let t=Ff[Mf(e.properties.class)];if(t&&t[0]!==`path`&&t[0]!==`service`)for(let r of kf(e,n))r.length>=2&&a.push({kind:t[0],pts:r})})}return a}function wf(e,t,n){let r=2**e.z;return(i,a)=>{let o=(e.x+i/t)/r,s=(e.y+a/t)/r,c=o*360-180,l=Math.atan(Math.sinh(Math.PI*(1-2*s)))*180/Math.PI;return n.toLocal(c,l)}}function Tf(e){let t=2**e.z;return`${e.z}/${(e.x%t+t)%t}/${e.y}`}function Ef(e,t){if(!t)return{at:(e,t)=>[e,t],area:1};let[n,r,i]=t.split(`/`).map(Number),a=2**n,o=(r+.5)/a*360-180,s=Math.atan(Math.sinh(Math.PI*(1-2*(i+.5)/a)))*180/Math.PI,c=$u({lat:s,lon:o}),l=c.mPerDegLon/e.mPerDegLon,u=c.mPerDegLat/e.mPerDegLat,d=(e.center.lon-o)*c.mPerDegLon,f=(e.center.lat-s)*c.mPerDegLat;return{at:(e,t)=>[d+e*l,f+t*u],area:l*u}}function Df(e,t){let n=wf(e,1,t),[r,i]=n(0,0),[a,o]=n(1,1);return[r,o,a,i]}function Of(e,t){let n=[];for(let r of Ad(e.loadGeometry())){let e=r.map(e=>e.map(e=>t(e.x,e.y)));for(let t of e){let e=t[0],n=t[t.length-1];t.length>1&&e[0]===n[0]&&e[1]===n[1]&&t.pop()}let[i,...a]=e;!i||i.length<3||n.push({outer:Hi(i,!0),holes:a.filter(e=>e.length>=3).map(e=>Hi(e,!1))})}return n}function kf(e,t){return e.loadGeometry().map(e=>e.map(e=>t(e.x,e.y)))}function Af(e,t){if(e)for(let n=0;n<e.length;n++)t(e.feature(n))}var jf=(e,t)=>typeof e==`number`&&Number.isFinite(e)?e:t,Mf=e=>typeof e==`string`?e:``,Nf={wood:`forest`,grass:`green`,wetland:`green`,farmland:`farmland`,sand:`sand`},Pf={cemetery:`green`,pitch:`green`,playground:`green`,stadium:`green`},Ff={motorway:[`motorway`,15],trunk:[`motorway`,13],primary:[`primary`,11],secondary:[`secondary`,9.5],tertiary:[`tertiary`,8],minor:[`minor`,6],busway:[`minor`,6],service:[`service`,3.5],track:[`service`,3],raceway:[`service`,6],path:[`path`,1.8],pier:[`path`,2.4]},If={river:[`river`,22],canal:[`canal`,14],stream:[`stream`,3],ditch:[`stream`,1.5],drain:[`stream`,1.5]},Lf={city:`city`,town:`town`,village:`village`,hamlet:`hamlet`,suburb:`suburb`,quarter:`suburb`,neighbourhood:`suburb`};function Rf(e,t,n){let r=$u(t),i=n/2,a=[],o=[],s=[],c=new Map,l=[],u=[],d=[],f=[],p=new Map,m=new Map;for(let t of e){let[e,n,h,g]=Df(t,r),_=Tf(t),v=Ef(r,_);l.push({key:_,box:[e,n,h,g]});let y=(t,r)=>t>=e&&t<h&&r>=n&&r<g,b=Math.max(e,-i),x=Math.max(n,-i),S=Math.min(h,i),C=Math.min(g,i),w=t.tile.layers,T=e=>w[e]?.extent??4096;if(S>b&&C>x){let e=wf(t,T(`building`),r);Af(w.building,t=>{if(t.type!==3||t.properties.hide_3d)return;let n=Math.max(jf(t.properties.render_height,5),1),r=t.properties.render_height!=null&&jf(t.properties.render_height,5)!==5,l=Math.max(0,Math.min(jf(t.properties.render_min_height,0),n-.5)),u=/^#[0-9a-f]{6}$/i.test(Mf(t.properties.colour))?Mf(t.properties.colour):``,d=t.id==null?``:String(t.id);for(let f of Of(t,e)){if(u){let[e,t,r,i]=qi(f.outer),a=(e+r)/2,s=(t+i)/2;y(a,s)&&o.push({x:a,y:s,colour:u,height:n,id:d||void 0,tile:_})}{let[e,t]=Yi(f.outer);if(y(e,t)){let e=Math.abs(Vi(f.outer)),t=c.get(_)??{area:0,tall:0};t.area+=e,n>=12&&(t.tall+=e),c.set(_,t)}}if(r&&l<=.5){let[e,t]=Yi(f.outer);y(e,t)&&s.push({x:e,y:t,height:n,area:Math.abs(Vi(f.outer))*v.area,tile:_})}for(let e of Zi(f,b,x,S,C,2)){let[t,o,s,c]=qi(e.outer),u=1e-6;if(!(b>-i&&t<=b+u||S<i&&s>=S-u||x>-i&&o<=x+u||C<i&&c>=C-u)){a.push({poly:e,height:n,minHeight:l,heightKnown:r,id:d,tile:_,whole:f});continue}let p=`${n}|${l}|${+!!r}|${d}`,h=m.get(p);h?h.push(e):m.set(p,[e])}}})}let E=(t,r)=>{let i=r.map(t=>Xi(t,e,n,h,g,1)).filter(e=>!!e);return i.length&&u.push({kind:t,polys:i}),i};{let e=wf(t,T(`water`),r);Af(w.water,t=>{if(t.type!==3||Mf(t.properties.brunnel)===`tunnel`)return;let n=u.length,r=E(`water`,Of(t,e));u.length>n&&(u[n].cls=Mf(t.properties.class)),Mf(t.properties.class)===`ocean`&&f.push(...r)})}{let e=wf(t,T(`landcover`),r);Af(w.landcover,t=>{let n=Nf[Mf(t.properties.class)];if(!n||t.type!==3)return;let r=u.length;E(n,Of(t,e)),u.length>r&&Mf(t.properties.subclass)&&(u[r].cls=Mf(t.properties.subclass))})}{let e=wf(t,T(`landuse`),r);Af(w.landuse,t=>{let n=Pf[Mf(t.properties.class)];if(!n||t.type!==3)return;let r=u.length;E(n,Of(t,e)),u.length>r&&(u[r].cls=Mf(t.properties.class))})}{let e=wf(t,T(`transportation`),r);Af(w.transportation,t=>{let n=Mf(t.properties.class),r=Mf(t.properties.brunnel),i=Number(t.properties.layer??0)||0,a=r===`tunnel`&&t.type===2&&i>=0&&!t.properties.indoor&&!!Ff[n],o=r===`tunnel`&&!a&&t.type===2&&!t.properties.indoor&&!!Ff[n]&&Ff[n][0]!==`path`;if(r===`tunnel`&&!a&&!o)return;if(t.type===3){if(n===`path`&&Mf(t.properties.subclass)===`pedestrian`&&E(`plaza`,Of(t,e)),n===`pier`){let n=u.length;E(`plaza`,Of(t,e)),u.length>n&&(u[n].cls=`pier`)}return}if(t.type!==2)return;let s=n===`rail`||n===`transit`,c=Ff[n];if(!c&&!s)return;let[l,f]=s?[`rail`,Mf(t.properties.subclass)===`tram`?1.6:3]:c,p=Number(t.properties.oneway),m=!s&&n!==`path`&&(p===1||p===-1)?p:void 0,h=s&&Mf(t.properties.subclass)===`funicular`;for(let i of kf(t,e))i.length>=2&&d.push({kind:l,widthM:f,pts:i,bridge:r===`bridge`,steps:n===`path`&&Mf(t.properties.subclass)===`steps`,...a?{passage:a}:{},...o?{tunnel:o}:{},...m?{oneway:m}:{},...h?{funicular:h}:{}})})}{let e=wf(t,T(`waterway`),r);Af(w.waterway,t=>{if(t.type!==2||Mf(t.properties.brunnel)===`tunnel`)return;let n=If[Mf(t.properties.class)];if(n)for(let r of kf(t,e))r.length>=2&&d.push({kind:n[0],widthM:n[1],pts:r,bridge:!1})})}zf(t,r,p)}for(let[e,t]of m){let[n,r,i,o]=e.split(`|`),[s,c,u]=[n,r,i].map(Number);for(let e of Qi(t)){let[t,n,r,i]=qi(e.outer),d=(t+r)/2,f=(n+i)/2,p=(l.find(({box:[e,t,n,r]})=>d>=e&&d<n&&f>=t&&f<r)??l[0]).key;a.push({poly:e,height:s,minHeight:c,heightKnown:u===1,id:o,tile:p,whole:e})}}return{buildings:a,colours:o,heights:s,tallShare:new Map([...c].map(([e,t])=>[e,t.area>0?t.tall/t.area:0])),features:{areas:u,lines:d,coastlines:[],sea:f},settlements:[...p.values()]}}function zf(e,t,n){let r=e.tile.layers.place;if(!r)return;let i=wf(e,r.extent,t);Af(r,e=>{let a=Lf[Mf(e.properties.class)],o=Mf(e.properties.name);if(!a||!o||e.type!==1)return;let s=e.loadGeometry()[0]?.[0];if(!s||s.x<0||s.y<0||s.x>=r.extent||s.y>=r.extent)return;let[c,l]=i(s.x,s.y),u=`${o}|${a}`,d=Math.hypot(c,l),f=n.get(u);f&&f.distanceM<=d||n.set(u,{name:o,kind:a,center:t.toLngLat(c,l),distanceM:d,bearingDeg:(Math.atan2(c,l)*180/Math.PI+360)%360})})}var Bf=`./`,Vf=()=>Bf;function Hf(e){Bf=e.endsWith(`/`)?e:e+`/`}function Uf(){try{return!(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`noroofsquares`)}catch{return!0}}var Wf=1,Gf=2**17,Kf=e=>Math.floor((e+180)/360*Gf);function qf(e){let t=e*Math.PI/180;return Math.floor((1-Math.log(Math.tan(t)+1/Math.cos(t))/Math.PI)/2*Gf)}var Jf=e=>e/Gf*360-180,Yf=e=>Math.atan(Math.sinh(Math.PI*(1-2*e/Gf)))*180/Math.PI;function Xf(e,t){return`${Math.floor(Yf(t+.5))},${Math.floor(Jf(e+.5))}`}function Zf(e){let t=e;if(t.length<28||t[0]!==82||t[1]!==83||t[2]!==81)throw Error(`not a roof squares file`);if(t[3]!==Wf)throw Error(`roof squares file of version ${t[3]}`);let n=new DataView(t.buffer,t.byteOffset,t.byteLength);if(t[4]!==17)throw Error(`roof squares at zoom ${t[4]}`);let r=n.getInt8(5),i=n.getInt16(6,!0),a=n.getUint32(8,!0),o=n.getUint32(12,!0),s=n.getUint16(16,!0),c=n.getUint16(18,!0),l=n.getUint16(22,!0),u=n.getUint32(24,!0),d=28,f=t.subarray(d,d+l*3);d+=l*3;let p=new Uint32Array(u),m=new Uint8Array(u),h=new Uint8Array(u*8),g=0;for(let e=0;e<u;e++){let n=0,r=1;for(;;){if(d>=t.length)throw Error(`roof squares file cut short`);let e=t[d++];if(n+=(e&127)*r,e<128)break;r*=128}g+=n,p[e]=g;let i=t[d++];if(m[e]=i,i&1)for(let n=0;n<4;n++)h[e*8+n]=t[d++];if(i&2)for(let n=0;n<4;n++)h[e*8+4+n]=t[d++]}if(d!==t.length)throw Error(`roof squares file of the wrong length`);let _=e=>e<l?[f[e*3],f[e*3+1],f[e*3+2]]:[128,128,128],v=(e,t,n,r)=>n?{n:h[e*8+t],share:h[e*8+t+1]/255,red:_(h[e*8+t+2]),other:_(h[e*8+t+3]),borrowed:r}:null;return{square:`${r},${i}`,at(e,t){let n=e-a,r=t-o;if(n<0||r<0||n>=s||r>=c)return null;let i=r*s+n,l=0,d=u-1;for(;l<=d;){let e=l+d>>1;if(p[e]<i)l=e+1;else if(p[e]>i)d=e-1;else{let t=m[e];return{houses:v(e,0,t&1,!!(t&4)),large:v(e,4,t&2,!!(t&8))}}}return null}}}function Qf(e){let t=new Map(e.map(e=>[e.square,e])),n=(e,n)=>{let r=Kf(((e+180)%360+360)%360-180),i=qf(n);return t.get(Xf(r,i))?.at(r,i)??null};return{houses:(e,t)=>n(e,t)?.houses??null,large:(e,t)=>n(e,t)?.large??null}}function $f(e,t){let n=t/111320,r=t/(111320*Math.max(.05,Math.cos(e.lat*Math.PI/180))),i=e=>((Math.floor(e)+180)%360+360)%360-180,a=new Set;for(let t=Math.floor(e.lat-n);t<=Math.floor(e.lat+n);t++)for(let n=Math.floor(e.lon-r);n<=Math.floor(e.lon+r);n++)a.add(`${t},${i(n)}`);return[...a]}var ep=500,tp=()=>`${Vf()}roofs/`,np=null,rp=new Map,ip=432e5,ap=4e3,op=`roofs:index`;function sp(e){if(!e)return null;try{let t=JSON.parse(e);return t?.format===Wf&&t.squares&&typeof t.squares==`object`?t:null}catch{return null}}async function cp(){let e=typeof AbortController>`u`?null:new AbortController,t=e?setTimeout(()=>e.abort(),ap):null;try{let t=await fetch(`${tp()}index.json`,{cache:`no-cache`,signal:e?.signal});return!t.ok||(t.headers.get(`content-type`)??``).includes(`html`)?null:await t.text()}catch{return null}finally{t!==null&&clearTimeout(t)}}async function lp(){let e=sp(await hf(op,ip));if(e)return e;let t=await cp(),n=sp(t);return n?(gf(op,t),n):sp(await hf(op,1/0))}function up(e,t){let n=rp.get(e);return n||(n=(async()=>{try{let n=await ld(`${tp()}${t.file}${t.sha?`?v=${t.sha}`:``}`);if(!n.ok)return null;let r=Zf(new Uint8Array(await n.arrayBuffer()));return r.square===e?r:null}catch{return null}})(),rp.set(e,n)),n}async function dp(e,t){if(!Uf())return null;let n=await(np??=lp());if(!n)return null;let r=$f(e,t/2+ep).filter(e=>Object.prototype.hasOwnProperty.call(n.squares,e)),i=(await Promise.all(r.map(e=>up(e,n.squares[e])))).filter(e=>e!==null);return i.length?Qf(i):null}function fp(e){if(!e)return null;let t=e.split(`;`)[0].trim().replace(`,`,`.`),n=/^(\d+(?:\.\d+)?)\s*'\s*(?:(\d+(?:\.\d+)?)\s*")?$/.exec(t);if(n)return Number(n[1])*.3048+(n[2]?Number(n[2])*.0254:0);let r=/^(-?\d+(?:\.\d+)?)\s*(m|meters?|metres?|ft|feet)?$/i.exec(t);if(!r)return null;let i=Number(r[1]);if(!Number.isFinite(i))return null;let a=(r[2]??`m`).toLowerCase();return a===`ft`||a===`feet`?i*.3048:i}function pp(e){if(!e)return null;let t=Number(e.split(`;`)[0].trim().replace(`,`,`.`));return Number.isFinite(t)&&t>=0?t:null}var mp=new Set([`garage`,`garages`,`shed`,`carport`,`hut`,`kiosk`,`roof`,`cabin`,`container`,`toilets`,`bunker`,`ruins`,`greenhouse`,`transformer_tower`,`service`]),hp=new Set([`house`,`detached`,`semidetached_house`,`bungalow`,`terrace`,`farm`,`static_caravan`,`houseboat`]),gp=new Set([`church`,`cathedral`,`chapel`,`mosque`,`synagogue`,`temple`]),_p=new Set([`apartments`,`commercial`,`office`,`hotel`,`hospital`,`university`,`dormitory`,`public`,`government`,`civic`,`college`,`school`]),vp=new Set([`industrial`,`warehouse`,`retail`,`supermarket`,`manufacture`,`hangar`,`parking`,`sports_hall`,`train_station`,`barn`,`farm_auxiliary`,`stable`]);function yp(e){let t=e??`yes`;return mp.has(t)?3:hp.has(t)?7.5:gp.has(t)?18:_p.has(t)?15:vp.has(t)?8:9}function bp(e){return mp.has(e??``)}function xp(e){let t=pp(e[`building:min_level`]),n=fp(e.min_height)??(t==null?0:t*3),r=fp(e.height)??fp(e[`building:height`]);if(r!=null&&r>0)return{height:Math.max(r,n+.5),minHeight:n,source:`height`};let i=pp(e[`building:levels`]);if(i!=null&&i>0){let t=pp(e[`roof:levels`])??0,r=i*3+t*3*.5;return{height:Math.max(r,n+.5),minHeight:n,source:`levels`}}return null}function Sp(e){let t=e.slice().sort((e,t)=>e-t),n=t.length>>1;return t.length%2?t[n]:(t[n-1]+t[n])/2}function Cp(e,t=250,n=5){let r=e.map(e=>xp(e.tags)),i=new Map,a=[],o=(e,n)=>`${Math.floor(e/t)},${Math.floor(n/t)}`;e.forEach((e,t)=>{let n=r[t];if(!n||bp(e.tags.building??e.tags[`building:part`]))return;let s=o(e.cx,e.cy),c=i.get(s);c||i.set(s,c=[]),c.push(n.height),a.push(n.height)});let s=a.length>=n?Sp(a):null,c=new Map;return e.map((e,a)=>{let o=r[a];if(o)return o;let l=e.tags.building??e.tags[`building:part`],u=pp(e.tags[`building:min_level`]),d=fp(e.tags.min_height)??(u==null?0:u*3);if(bp(l))return{height:Math.max(yp(l),d+.5),minHeight:d,source:`default`};let f=Math.floor(e.cx/t),p=Math.floor(e.cy/t),m=`${f},${p}`,h=c.get(m);if(h===void 0){let e=[];for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++)e.push(...i.get(`${f+t},${p+n}`)??[]);h=e.length>=n?Sp(e):null,c.set(m,h)}let g=h??s;return g==null?{height:Math.max(yp(l),d+.5),minHeight:d,source:`default`}:{height:Math.max(g,d+.5),minHeight:d,source:`median`}})}function wp(e){return e===`median`||e==="default"}var Tp=e=>Math.max(e*1.5,e+15);function Ep(e,t,n,r,i){let a=e.sizeM/2,o=(e,t)=>Math.abs(e)<=a&&Math.abs(t)<=a,s=[],c=[];for(let a of[r,(r+i)/2,i])for(let r=0;r<12;r++){let i=r*Math.PI/12,l=Math.cos(i)*a,u=Math.sin(i)*a,d=o(t+l,n+u),f=o(t-l,n-u);d&&f&&s.push((vd(e,t+l,n+u)+vd(e,t-l,n-u))/2),d&&c.push(vd(e,t+l,n+u)),f&&c.push(vd(e,t-l,n-u))}let l=s.length>=8?s:c;return l.length<6?NaN:(l.sort((e,t)=>e-t),l[Math.floor(l.length*.25)])}function Dp(e,t,n,r,i,a){let o=e.sizeM/2,s=(e,t)=>Math.abs(e)<=o&&Math.abs(t)<=o,c=(r,i,[a,o])=>{let c=1/0;for(let l=0;l<=4;l++){let u=a+(o-a)*l/4,d=t+r*u,f=n+i*u;if(!s(d,f))return NaN;c=Math.min(c,vd(e,d,f))}return c},l=0,u=0;for(let e=0;e<24;e++){let t=e*Math.PI/12,n=c(Math.cos(t),Math.sin(t),r),o=c(Math.cos(t),Math.sin(t),i);Number.isNaN(n)||Number.isNaN(o)||(l++,n-o>a&&u++)}return l<8?null:u>=l*.75}function Op(e,t){let n=t.outer,r=Math.abs(Vi(n))-t.holes.reduce((e,t)=>e+Math.abs(Vi(t)),0);if(n.length<3)return null;let{n:i,sizeM:a,elev:o}=e,s=a/(i-1),c=a/2,l=1/0,u=1/0,d=-1/0,f=-1/0;for(let[e,t]of n)l=Math.min(l,e),u=Math.min(u,t),d=Math.max(d,e),f=Math.max(f,t);if(d<-c||l>c||f<-c||u>c)return null;let p=0,m=0;for(let e=Math.max(0,Math.ceil((u+c)/s));e<=Math.min(i-1,Math.floor((f+c)/s));e++)for(let t=Math.max(0,Math.ceil((l+c)/s));t<=Math.min(i-1,Math.floor((d+c)/s));t++)Ji([-c+t*s,-c+e*s],n)&&(p+=o[e*i+t],m++);let h=(l+d)/2,g=(u+f)/2,_=m?p/m:vd(e,h,g),v=Math.sqrt(Math.max(r,1)/Math.PI),y=Ep(e,h,g,v+25,v+45);if(Number.isNaN(y))return null;let b=_-y;return{bump:b,near:y,hill:Dp(e,h,g,[v+25,v+45],[v+90,v+130],Math.max(3,.3*b))??!0,area:r}}var kp=(e,t)=>e.bump>t&&e.bump<=(e.known?Tp(e.height):250)&&!e.hill;function Ap(e,t){let n=1/0;for(let r=0,i=t.length-1;r<t.length;i=r++){let[a,o]=t[i],[s,c]=t[r],l=s-a,u=c-o,d=l*l+u*u,f=d>0?Math.max(0,Math.min(1,((e[0]-a)*l+(e[1]-o)*u)/d)):0;n=Math.min(n,Math.hypot(e[0]-(a+f*l),e[1]-(o+f*u)))}return n}function jp(e,t){let{n,sizeM:r,elev:i}=e,a=r/(n-1),o=r/2,s=[],c=new Map,l=e=>{let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let[a,o]of e.outer)t=Math.min(t,a),n=Math.min(n,o),r=Math.max(r,a),i=Math.max(i,o);return[(t+r)/2,(n+i)/2]};for(let e of t){let[t,n]=l(e.poly),r=`${Math.floor(t/100)},${Math.floor(n/100)}`,i=c.get(r)??[];i.push({x:t,y:n,height:e.height}),c.set(r,i)}let u=(e,t,n)=>{let r=0;for(let i=Math.floor((e-n)/100);i<=Math.floor((e+n)/100);i++)for(let a=Math.floor((t-n)/100);a<=Math.floor((t+n)/100);a++)for(let o of c.get(`${i},${a}`)??[])Math.hypot(o.x-e,o.y-t)<=n&&(r=Math.max(r,o.height));return r};for(let[n,r]of t.entries()){let t=Op(e,r.poly);if(!t||t.area<800)continue;let i=r.poly.outer,a=1/0,o=1/0,c=-1/0,l=-1/0;for(let[e,t]of i)a=Math.min(a,e),o=Math.min(o,t),c=Math.max(c,e),l=Math.max(l,t);let d=Math.sqrt(t.area/Math.PI),f=Math.max(r.height,u((a+c)/2,(o+l)/2,d+60));s.push({index:n,known:r.heightKnown!==!1,ring:i,poly:r.poly,bbox:[a,o,c,l],ref:t.near,bump:t.bump,height:f,hill:t.hill})}let d=s.filter(e=>kp(e,3)).length,f={large:s.length,bumped:d,applied:!1,lowered:0,maxDrop:0,remaining:d,heights:new Map};if(d<5||d<s.length*.15)return f;f.applied=!0;let p=Math.max(a*1.5,20);for(let e of s){if(!kp(e,1))continue;let r=t[e.index].height;!e.known&&e.bump>=3&&e.bump>r&&f.heights.set(e.index,Math.round(e.bump*10)/10);let[s,c,l,u]=e.bbox;for(let t=Math.max(0,Math.ceil((c-p+o)/a));t<=Math.min(n-1,Math.floor((u+p+o)/a));t++)for(let r=Math.max(0,Math.ceil((s-p+o)/a));r<=Math.min(n-1,Math.floor((l+p+o)/a));r++){let s=[-o+r*a,-o+t*a],c=t*n+r,l=i[c];if(l<=e.ref)continue;let u=Ji(s,e.ring)?0:Ap(s,e.ring);if(u>=p)continue;let d=e.ref+(l-e.ref)*(u/p);d<l&&(f.maxDrop=Math.max(f.maxDrop,l-d),i[c]=d,f.lowered++)}}let m=-1/0;for(let e of i)m=Math.max(m,e);return e.max=m,f.remaining=s.filter(t=>{let n=Op(e,t.poly);return!!n&&kp({...t,bump:n.bump,hill:n.hill},3)}).length,f}var Mp=.15;function Np(e){let t=new Map,n=[],r=e.map((e,r)=>{let i=e.whole??e.poly,a=t.get(i);a||t.set(i,a=new Map);let o=a.get(e.height);return o===void 0?(a.set(e.height,o=n.length),n.push({outer:i.outer,height:e.height,id:e.id??``,minHeight:e.minHeight,first:r})):n[o].minHeight=Math.min(n[o].minHeight,e.minHeight),o}),i=n.map(e=>qi(e.outer)),a=n.map(e=>Math.abs(Vi(e.outer))),o=n.map((e,t)=>t).sort((e,t)=>{let[r,i]=[n[e],n[t]];return a[t]-a[e]||r.height-i.height||(r.id<i.id?-1:+(r.id>i.id))||r.minHeight-i.minHeight||r.first-i.first}),s=new Float32Array(n.length),c=new Map,l=(e,t)=>(e+32768)*65536+(t+32768);for(let e of o){let[t,r,a,o]=i[e],u=new Set,d=Math.floor(t/64),f=Math.floor(a/64),p=Math.floor(r/64),m=Math.floor(o/64);for(let e=d;e<=f;e++)for(let t=p;t<=m;t++)for(let n of c.get(l(e,t))??[])u.add(n);let h=[...u].filter(e=>{let n=i[e];return Math.min(a,n[2])-Math.max(t,n[0])>.3&&Math.min(o,n[3])-Math.max(r,n[1])>.3}),g=n[e].height;for(let e=0;e<8&&h.some(e=>Math.abs(s[e]-g)<.09);e++)g+=Mp;s[e]=g;for(let t=d;t<=f;t++)for(let n=p;n<=m;n++){let r=c.get(l(t,n));r?r.push(e):c.set(l(t,n),[e])}}let u=new Float32Array(e.length);return e.forEach((e,t)=>u[t]=s[r[t]]),u}function Pp(e,t,n,r){let i=Np(e),a=[],o=0,s=0;for(let t of e){let e=[t.poly.outer,...t.poly.holes],n=[],r=[],i=0;for(let t of e){n.length&&r.push(n.length/2);for(let[e,r]of t)n.push(e,r);i+=t.length}let c=ks(n,r.length?r:void 0,2);a.push(c);let l=t.minHeight>.5;o+=i*4+i*(l?2:1),s+=i*6+c.length*(l?2:1)}let c=new Float32Array(o*3),l=new Float32Array(o*3),u=new Float32Array(o),d=new Float32Array(o),f=new Float32Array(o),p=new Float32Array(e.length),m=new Uint32Array(e.length+1),h=new Float32Array(e.length*4),g=new Uint32Array(s),_=0,v=0,y=0,b=0,x=(e,t,i,a,o,s,p,m)=>(c[_*3]=e,c[_*3+1]=(i-n)*r+a,c[_*3+2]=-t,l[_*3]=s,l[_*3+1]=p,l[_*3+2]=m,u[_]=i,d[_]=a,f[_]=o,_++);e.forEach((e,n)=>{let r=t(e.poly);p[n]=r,m[n]=_,h.set(qi(e.poly.outer),n*4);let o=i[n],s=e.minHeight>.5?e.minHeight:-1.5;y=Math.max(y,o),e.estimated&&b++;let c=[e.poly.outer,...e.poly.holes];for(let e of c){let t=e.length;for(let n=0;n<t;n++){let[i,a]=e[n],[c,l]=e[(n+1)%t],u=c-i,d=l-a,f=Math.hypot(u,d)||1,p=d/f,m=u/f,h=x(i,a,r,s,o,p,0,m),_=x(c,l,r,s,o,p,0,m),y=x(c,l,r,o,o,p,0,m),b=x(i,a,r,o,o,p,0,m);g[v++]=h,g[v++]=_,g[v++]=y,g[v++]=h,g[v++]=y,g[v++]=b}}let l=c.flat(),u=a[n],d=_;for(let[e,t]of l)x(e,t,r,o,o,0,1,0);for(let e=0;e<u.length;e+=3){let[t,n,r]=[u[e],u[e+1],u[e+2]];Lp(l[t],l[n],l[r])>0?(g[v++]=d+t,g[v++]=d+n,g[v++]=d+r):(g[v++]=d+t,g[v++]=d+r,g[v++]=d+n)}if(e.minHeight>.5){let t=_;for(let[t,n]of l)x(t,n,r,e.minHeight,o,0,-1,0);for(let e=0;e<u.length;e+=3){let[n,r,i]=[u[e],u[e+1],u[e+2]];Lp(l[n],l[r],l[i])>0?(g[v++]=t+n,g[v++]=t+i,g[v++]=t+r):(g[v++]=t+n,g[v++]=t+r,g[v++]=t+i)}}}),m[e.length]=_;let S=new ve;S.setAttribute(`position`,new V(c,3)),S.setAttribute(`normal`,new V(l,3)),S.setAttribute(`aHag`,new V(d,1)),S.setAttribute(`color`,new V(new Float32Array(o*3).fill(1),3)),S.setAttribute(`aRidge`,new V(new Float32Array(o*4),4));let C=new Float32Array(o*2);for(let t=0;t<e.length;t++){let e=(h[t*4]+h[t*4+2])/2,n=-(h[t*4+1]+h[t*4+3])/2;for(let r=m[t];r<m[t+1];r++)C[r*2]=e,C[r*2+1]=n}return S.setAttribute(`aFoot`,new V(C,2)),S.setIndex(new V(g,1)),S.computeBoundingSphere(),{geometry:S,ground:u,hag:d,buildingHeight:f,buildingGround:p,starts:m,bounds:h,count:e.length,estimatedCount:b,maxHeight:y}}function Fp(e,t){let n=0,r=e.count-1;for(;n<r;){let i=n+r+1>>1;e.starts[i]<=t?n=i:r=i-1}return n}function Ip(e,t,n){let[r,i]=n,a=[];for(let o=0;o<e.count;o++){let s=o*4;if(r<e.bounds[s]||i<e.bounds[s+1]||r>e.bounds[s+2]||i>e.bounds[s+3])continue;let{outer:c,holes:l}=t[o].poly;Ji(n,c)&&!l.some(e=>Ji(n,e))&&a.push(o)}return a}function Lp(e,t,n){return(t[0]-e[0])*(n[1]-e[1])-(t[1]-e[1])*(n[0]-e[0])}function Rp(e,t,n){let r=e.geometry.getAttribute(`position`),i=r.array;for(let r=0;r<e.ground.length;r++)i[r*3+1]=(e.ground[r]-n)*t+e.hag[r];r.needsUpdate=!0,e.geometry.computeBoundingSphere()}var zp=[[0,`#f0f921`],[10,`#f89540`],[20,`#cc4778`],[40,`#9c179e`],[80,`#5c01a6`],[160,`#0d0887`]],Bp={white:`#f7f5f0`,grey:`#a7a39b`,sand:`#d9bd8c`,dark:`#56524d`},Vp=zp.map(([e,t])=>[e,new z(t)]);function Hp(e,t=new z){if(e<=Vp[0][0])return t.copy(Vp[0][1]);for(let n=1;n<Vp.length;n++){let[r,i]=Vp[n];if(e<=r){let[a,o]=Vp[n-1];return t.copy(o).lerp(i,(e-a)/(r-a))}}return t.copy(Vp[Vp.length-1][1])}function Up(e,t){let n=e.geometry.getAttribute(`aRidge`);n&&(n.array.fill(0),n.needsUpdate=!0);let r=e.geometry.getAttribute(`color`),i=r.array,a=new z,o=t===`ramp`?null:new z(Bp[t]),s=-1;for(let t=0;t<e.buildingHeight.length;t++){let n=e.buildingHeight[t];o?a.copy(o):n!==s&&Hp(n,a),s=o?-1:n,i[t*3]=a.r,i[t*3+1]=a.g,i[t*3+2]=a.b}r.needsUpdate=!0}function Wp(e,t,n){let r=e.geometry.getAttribute(`color`),i=r.array;for(let r of t)for(let t=e.starts[r];t<e.starts[r+1];t++)i[t*3]=n.r,i[t*3+1]=n.g,i[t*3+2]=n.b;r.needsUpdate=!0}function Gp(e,t,n){let r=e.geometry.getAttribute(`color`),i=r.array,a=e.geometry.getAttribute(`normal`),o=e.geometry.getAttribute(`aRidge`),s=o?.array;for(let r=0;r<e.count;r++){let o=n((e.bounds[r*4]+e.bounds[r*4+2])/2,(e.bounds[r*4+1]+e.bounds[r*4+3])/2,t[r]);if(!o)continue;let c=o instanceof z?null:o,l=c?.pitched?qp((t[r].whole??t[r].poly).outer):null;for(let t=e.starts[r];t<e.starts[r+1];t++){let e=a.getY(t)>.5,n=c?e?c.roof:c.walls:o;i[t*3]=n.r,i[t*3+1]=n.g,i[t*3+2]=n.b,s&&s.set(l&&e?[l.ax,-l.ay,l.x,-l.y]:[0,0,0,0],t*4)}}r.needsUpdate=!0,o&&(o.needsUpdate=!0)}var Kp=[-Math.SQRT1_2,Math.SQRT1_2];function qp(e){let t={area:1/0,ux:1,uy:0,lo:0,hi:0,lo2:0,hi2:0};for(let n=0;n<e.length;n++){let[r,i]=e[n],[a,o]=e[(n+1)%e.length],s=Math.hypot(a-r,o-i);if(s<.5)continue;let c=(a-r)/s,l=(o-i)/s,u=1/0,d=-1/0,f=1/0,p=-1/0;for(let[t,n]of e){let e=t*c+n*l,r=-t*l+n*c;u=Math.min(u,e),d=Math.max(d,e),f=Math.min(f,r),p=Math.max(p,r)}let m=(d-u)*(p-f);m<t.area*.995&&(t={area:m,ux:c,uy:l,lo:u,hi:d,lo2:f,hi2:p})}let{ux:n,uy:r,lo:i,hi:a,lo2:o,hi2:s}=t,c=(i+a)/2,l=(o+s)/2,u=c*n-l*r,d=c*r+l*n,[f,p]=a-i>=(s-o)*.99?[-r,n]:[n,r];return f*Kp[0]+p*Kp[1]<0&&([f,p]=[-f,-p]),{x:u,y:d,ax:f,ay:p}}var Jp={value:0},Yp={value:new z(`#e4eaf1`)},Xp=`varying float vSnowUp;`;function Zp(e){return`{
  vec3 snowN = objectNormal;
  ${e?`#ifdef USE_INSTANCING
  mat3 snowM = mat3(instanceMatrix);
  snowN = snowM * (snowN / vec3(dot(snowM[0], snowM[0]), dot(snowM[1], snowM[1]), dot(snowM[2], snowM[2])));
  #endif`:``}
  vSnowUp = normalize(mat3(modelMatrix) * snowN).y;
}`}var Qp=.45,$p=.8,em=`uniform float uSnow;
uniform vec3 uSnowWhite;
varying float vSnowUp;`;function tm(e=Qp,t=$p){return`diffuseColor.rgb = mix(diffuseColor.rgb, uSnowWhite, uSnow * smoothstep(${e.toFixed(2)}, ${t.toFixed(2)}, vSnowUp));`}function nm(e,t,n){return`snow-${e?`many`:`one`}-${(t??Qp).toFixed(2)}-${(n??$p).toFixed(2)}`}function rm(){return{uSnow:Jp,uSnowWhite:Yp}}function im(e,t,n,r,i){let a=e.onBeforeCompile,o=e.customProgramCacheKey.bind(e),s=i?`-cap-${i[0].toFixed(2)}-${i[1].toFixed(2)}`:``;e.customProgramCacheKey=()=>`${o()}|${nm(t,n,r)}${s}`;let c=i?tm(n,r).replace(/vSnowUp\)\);$/,`vSnowUp) * smoothstep(${i[0].toFixed(2)}, ${i[1].toFixed(2)}, vSnowH));`):tm(n,r);e.onBeforeCompile=(n,r)=>{a.call(e,n,r),Object.assign(n.uniforms,rm()),n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>\n${Xp}${i?`
varying float vSnowH;`:``}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\n${Zp(t)}${i?`
vSnowH = position.y;`:``}`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>\n${em}${i?`
varying float vSnowH;`:``}`).replace(`#include <color_fragment>`,`#include <color_fragment>\n${c}`)}}function am(){return{uEx:{value:1},uMinElev:{value:0},uInterval:{value:10},uContourColor:{value:new z(`#6f6559`)}}}function om(e,t,n){let r=`elev-${n.majorOnly?`m`:``}`;e.customProgramCacheKey=()=>r,e.onBeforeCompile=e=>{Object.assign(e.uniforms,t,{uContour:n.contour}),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
uniform float uEx;
uniform float uMinElev;
varying float vElev;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vElev = transformed.y / uEx + uMinElev;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
uniform float uInterval;
uniform float uContour;
uniform vec3 uContourColor;
varying float vElev;`).replace(`#include <color_fragment>`,`#include <color_fragment>
if (uContour > 0.0) {
  float f = vElev / uInterval;
  float fw = max(fwidth(f), 1e-5);
  float d = abs(fract(f + 0.5) - 0.5);
  float k = floor(f + 0.5);
  float major = 1.0 - step(0.5, mod(k, 5.0));
  float halfW = mix(0.55, 1.0, major);
  float line = 1.0 - smoothstep(halfW * fw, (halfW + 1.0) * fw, d);
  ${n.majorOnly?`line *= major;`:``}
  diffuseColor.rgb = mix(diffuseColor.rgb, uContourColor, line * mix(0.42, 0.78, major) * uContour);
}`)}}function sm(e){e.customProgramCacheKey=()=>`bldg-ao-ridge-snow`,e.onBeforeCompile=e=>{Object.assign(e.uniforms,rm()),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>\nattribute float aHag;\nvarying float vHag;\nattribute vec4 aRidge;\nvarying vec4 vRidge;\nvarying vec2 vRoofXZ;\n${Xp}`).replace(`#include <begin_vertex>`,`#include <begin_vertex>\nvHag = aHag;\nvRidge = aRidge;\nvRoofXZ = position.xz;\n${Zp(!1)}`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>\nvarying float vHag;\nvarying vec4 vRidge;\nvarying vec2 vRoofXZ;\n${em}`).replace(`#include <color_fragment>`,`#include <color_fragment>\ndiffuseColor.rgb *= mix(0.66, 1.0, smoothstep(0.0, 7.0, vHag));\n${tm()}\nif (dot(vRidge.xy, vRidge.xy) > 0.5 && dot(vRoofXZ - vRidge.zw, vRidge.xy) < 0.0) diffuseColor.rgb *= 0.72;`)}}function cm(e,t,n){let{n:r,sizeM:i}=e,a=i/(r-1),o=i/2,s=new Uint8Array(r*r);if(n)for(let e=0;e<r;e++)for(let t=0;t<r;t++)n(-o+t*a,-o+e*a)&&(s[e*r+t]=1);for(let e of t){let t=1/0,n=1/0,i=-1/0,c=-1/0;for(let[r,a]of e.outer)t=Math.min(t,r),n=Math.min(n,a),i=Math.max(i,r),c=Math.max(c,a);for(let l=Math.max(0,Math.ceil((n+o)/a));l<=Math.min(r-1,Math.floor((c+o)/a));l++)for(let n=Math.max(0,Math.ceil((t+o)/a));n<=Math.min(r-1,Math.floor((i+o)/a));n++){let t=[-o+n*a,-o+l*a];Ji(t,e.outer)&&!e.holes.some(e=>Ji(t,e))&&(s[l*r+n]=1)}}return s}var lm=(e,t)=>cm(e,t),um=class{grid;uniforms;group=new L;surface;walls;base;plinth;wallTopIndex;ex=1;constructor(e,t,n,r){this.grid=e,this.uniforms=n;let{n:i,sizeM:a}=e;this.plinth=Math.max(a*.025,20);let o=new Float32Array(i*i*3),s=new Float32Array(i*i*2),c=a/2,l=a/(i-1);for(let e=0;e<i;e++)for(let t=0;t<i;t++){let n=e*i+t;o[n*3]=-c+t*l,o[n*3+2]=c-e*l,s[n*2]=t/(i-1),s[n*2+1]=e/(i-1)}let u=new Uint32Array((i-1)*(i-1)*6),d=0;for(let e=0;e<i-1;e++)for(let t=0;t<i-1;t++){let n=e*i+t,r=n+1,a=n+i,o=a+1;u[d++]=n,u[d++]=r,u[d++]=a,u[d++]=r,u[d++]=o,u[d++]=a}let f=new ve;f.setAttribute(`position`,new V(o,3)),f.setAttribute(`uv`,new V(s,2)),f.setIndex(new V(u,1));let p=new B({map:t,roughness:.96,metalness:0});om(p,n,{contour:r}),this.surface=new q(f,p),this.surface.castShadow=!0,this.surface.receiveShadow=!0;let m=[{cells:dm(i).map(e=>e),normal:[0,0,1]},{cells:dm(i).map(e=>(i-1)*i+e),normal:[0,0,-1]},{cells:dm(i).map(e=>e*i),normal:[-1,0,0]},{cells:dm(i).map(e=>e*i+i-1),normal:[1,0,0]}],h=m.length*(i-1),g=new Float32Array(h*4*3),_=new Float32Array(h*4*3),v=new Uint32Array(h*6);this.wallTopIndex=new Uint32Array(h*4).fill(4294967295);let y=0,b=0;for(let e of m)for(let t=0;t<i-1;t++){let n=e.cells[t],r=e.cells[t+1],i=o[n*3],a=o[n*3+2],s=o[r*3],c=o[r*3+2],l=[[i,0,a,n],[s,0,c,r],[s,-this.plinth,c,-1],[i,-this.plinth,a,-1]],u=y;for(let[t,n,r,i]of l)g[y*3]=t,g[y*3+1]=n,g[y*3+2]=r,_.set(e.normal,y*3),i>=0&&(this.wallTopIndex[y]=i),y++;let d=s-i;(c-a)*this.plinth*e.normal[0]-d*this.plinth*e.normal[2]>0?v.set([u,u+1,u+3,u+1,u+2,u+3],b):v.set([u,u+3,u+1,u+1,u+3,u+2],b),b+=6}let x=new ve;x.setAttribute(`position`,new V(g,3)),x.setAttribute(`normal`,new V(_,3)),x.setIndex(new V(v,1));let S=new B({color:`#c2b49e`,roughness:1,metalness:0});om(S,n,{contour:{value:.55}}),this.walls=new q(x,S),this.walls.castShadow=!0,this.walls.receiveShadow=!0;let C=new ve,w=-this.plinth;C.setAttribute(`position`,new V(new Float32Array([-c,w,-c,c,w,-c,c,w,c,-c,w,c]),3)),C.setAttribute(`normal`,new V(new Float32Array([0,-1,0,0,-1,0,0,-1,0,0,-1,0]),3)),C.setIndex([0,1,2,0,2,3]),this.base=new q(C,new B({color:`#8c7f6c`,roughness:1})),this.group.add(this.surface,this.walls,this.base),this.setExaggeration(1)}y(e){return(e-this.grid.min)*this.ex}get exaggeration(){return this.ex}setExaggeration(e){this.ex=e,this.uniforms.uEx.value=e,this.uniforms.uMinElev.value=this.grid.min;let{elev:t,min:n}=this.grid,r=this.surface.geometry.getAttribute(`position`),i=r.array;for(let r=0;r<t.length;r++)i[r*3+1]=(t[r]-n)*e;r.needsUpdate=!0,this.surface.geometry.computeVertexNormals(),this.surface.geometry.computeBoundingSphere(),this.surface.geometry.computeBoundingBox();let a=this.walls.geometry.getAttribute(`position`),o=a.array;for(let r=0;r<this.wallTopIndex.length;r++){let i=this.wallTopIndex[r];i!==4294967295&&(o[r*3+1]=(t[i]-n)*e)}a.needsUpdate=!0,this.walls.geometry.computeBoundingSphere()}dispose(){for(let e of[this.surface,this.walls,this.base])e.geometry.dispose(),e.material.dispose()}};function dm(e){return Array.from({length:e},(e,t)=>t)}var fm=new Set([`river`,`canal`,`stream`]),pm=40,mm=class{grid;group=new L;onBuildings=null;uniforms=am();contour={value:0};terrain;overlay;buildings=null;specs=[];roofBumps=null;features=null;sea=null;pin;accent;pinAt=[0,0];pinned=[];markPinned=!1;style=`white`;seaFraction=0;layers={roads:!0,water:!0,green:!0};overlays=[];tint=null;constructor(e,t,n){this.grid=e,this.overlay=new Ii(t),this.overlay.draw(null,e.sizeM,this.layers),this.terrain=new um(e,this.overlay.texture,this.uniforms,this.contour),this.uniforms.uInterval.value=Td(e.max-e.min),this.accent=new z(n),this.pin=hm(e.sizeM,n),this.group.add(this.terrain.group,this.pin),this.placePin()}get sizeM(){return this.grid.sizeM}get exaggeration(){return this.terrain.exaggeration}elevationAt(e,t){return vd(this.grid,e,t)}get featureSet(){return this.features}groundY(e,t){return this.terrain.y(vd(this.grid,e,t))}addOverlay(e){this.overlays.push(e),e.object&&this.group.add(e.object),e.place?.(this),e.paint&&this.repaint()}removeOverlay(e,t=!0){let n=this.overlays.indexOf(e);n<0||(this.overlays.splice(n,1),e.object&&this.group.remove(e.object),e.dispose?.(),t&&e.paint&&this.repaint())}repaint(){let e=[...this.overlays].sort((e,t)=>(e.order??0)-(t.order??0));this.overlay.painters=e.flatMap(e=>e.paint?[e.paint]:[]),this.overlay.draw(this.features,this.grid.sizeM,this.layers)}showPin(e){this.pin.visible=e}centerY(){return this.terrain.y(vd(this.grid,0,0))}setBuildings(e){let t=e.map(e=>Yi(e.poly.outer)),n=Cp(e.map((e,n)=>({tags:e.tags,cx:t[n][0],cy:t[n][1]})));this.setBuildingSpecs(e.map((e,t)=>({poly:e.poly,height:n[t].height,minHeight:n[t].minHeight,estimated:wp(n[t].source),heightKnown:!wp(n[t].source)})))}setBuildingSpecs(e){this.clearBuildings(),this.roofBumps=jp(this.grid,e);let t=this.roofBumps.heights,n=t.size?e.map((e,n)=>t.has(n)?{...e,height:Math.max(t.get(n),e.minHeight+.5)}:e):e;this.roofBumps.lowered&&(this.uniforms.uInterval.value=Td(this.grid.max-this.grid.min),this.setExaggeration(this.exaggeration));let r=Pp(n,e=>{let t=1/0;for(let[n,r]of e.outer)t=Math.min(t,vd(this.grid,n,r));return t},this.grid.min,this.exaggeration);this.specs=n;let i=new B({vertexColors:!0,roughness:.82,metalness:0});sm(i);let a=new q(r.geometry,i);a.castShadow=!0,a.receiveShadow=!0,this.onBuildings?.(a),this.buildings={build:r,mesh:a},this.group.add(a),this.refreshPin()}setPin(e,t,n=!0){let r=this.grid.sizeM/2;this.pinAt=[ee.clamp(e,-r,r),ee.clamp(t,-r,r)],this.markPinned=n,this.refreshPin()}pinInfo(){return{e:this.pinAt[0],n:this.pinAt[1],buildings:this.pinned.length,marked:this.markPinned&&this.pinned.length>0,visible:this.pin.visible}}printWater(){let e=(this.features?.areas??[]).filter(e=>e.kind===`water`).flatMap(e=>e.polys),t=this.sea;if(!e.length&&!t)return null;let n=cm(this.grid,e,t?(e,n)=>oa(t,e,n):void 0);return n.some(e=>e===1)?n:null}printGreen(){let e=(this.features?.areas??[]).filter(e=>e.kind===`green`||e.kind===`forest`).flatMap(e=>e.polys);if(!e.length)return null;let t=lm(this.grid,e),n=this.printWater();if(n)for(let e=0;e<t.length;e++)n[e]&&(t[e]=0);return t.some(e=>e===1)?t:null}printRoads(){return(this.features?.lines??[]).filter(e=>!fm.has(e.kind)).map(e=>({pts:e.pts,widthM:e.widthM,bridge:e.bridge}))}printBuildings(){let e=this.buildings?.build;return e?this.specs.map((t,n)=>({poly:t.poly,top:(e.buildingGround[n]-this.grid.min)*this.exaggeration+t.height})):[]}pick(e){let t=[this.terrain.surface];this.buildings&&t.push(this.buildings.mesh);let n=e.intersectObjects(t,!1)[0];if(!n)return null;let r=[n.point.x,-n.point.z],i=this.grid.sizeM/2;if(Math.abs(r[0])>i||Math.abs(r[1])>i)return null;if(this.buildings&&n.object===this.buildings.mesh&&n.face){let[e,t]=this.spotIn(Fp(this.buildings.build,n.face.a),r,n.face.normal);return{e,n:t,building:!0}}return{e:r[0],n:r[1],building:!1}}spotIn(e,t,n){let{outer:r,holes:i}=this.specs[e].poly,a=e=>Ji(e,r)&&!i.some(t=>Ji(e,t)),o=this.buildings.build.bounds,s=e*4;if(o[s+2]-o[s]<=pm&&o[s+3]-o[s+1]<=pm){let e=Yi(r);if(a(e))return e}let c=[t[0]-n.x*.75,t[1]+n.z*.75];return a(c)?c:t}refreshPin(){this.pinned=this.buildings?Ip(this.buildings.build,this.specs,this.pinAt):[],this.paint(),this.placePin()}paint(){this.buildings&&(Up(this.buildings.build,this.style),this.tint&&Gp(this.buildings.build,this.specs,this.tint),this.painted.size&&this.specs.forEach((e,t)=>{let n=this.painted.get(e.poly);n&&Wp(this.buildings.build,[t],n)}),this.markPinned&&this.pinned.length&&Wp(this.buildings.build,this.pinned,this.accent))}painted=new Map;paintBuilding(e,t){t?this.painted.set(e,new z(t)):this.painted.delete(e),this.paint()}setFeatures(e){this.features=e;let t=e.sea?.length?this.checkSea(ca(e.sea,this.grid.sizeM,1024)):this.seaFromCoastlines(e.coastlines);this.overlay.setSea(t),this.sea=t,t&&(this.seaFraction=sa(t),this.flattenSea(t)),this.overlay.draw(e,this.grid.sizeM,this.layers)}setExaggeration(e){this.terrain.setExaggeration(e),this.buildings&&Rp(this.buildings.build,e,this.grid.min),this.placePin();for(let e of this.overlays)e.place?.(this)}seaFromCoastlines(e){return e.length?this.checkSea(aa(e,this.grid.sizeM,1024)):null}checkSea(e){if(!e)return null;let{n:t,sizeM:n,elev:r}=this.grid,i=n/(t-1),a=n/2,o=[];for(let n=0;n<t;n+=2)for(let s=0;s<t;s+=2)oa(e,-a+s*i,-a+n*i)&&o.push(r[n*t+s]);return o.length===0?null:(o.sort((e,t)=>e-t),o[o.length>>1]<=3?e:null)}flattenSea(e){let t=this.grid,n=t.sizeM/(t.n-1),r=t.sizeM/2,i=1/0,a=-1/0;for(let o=0;o<t.n;o++)for(let s=0;s<t.n;s++){let c=o*t.n+s;oa(e,-r+s*n,-r+o*n)&&(t.elev[c]=0),i=Math.min(i,t.elev[c]),a=Math.max(a,t.elev[c])}t.min=i,t.max=a,this.uniforms.uInterval.value=Td(a-i),this.setExaggeration(this.exaggeration)}setBuildingTint(e){this.tint=e,this.paint()}get tinted(){return this.tint!==null}setStyle(e){this.style=e,this.paint()}setLayers(e){this.layers={...e},this.overlay.draw(this.features,this.grid.sizeM,this.layers)}setContours(e){this.contour.value=+!!e}inspect(){let e=this.buildings?.build;if(!e)return null;let t=e.geometry.getAttribute(`position`),n=this.specs.map((n,r)=>{let i=Math.abs(Vi(n.poly.outer))-n.poly.holes.reduce((e,t)=>e+Math.abs(Vi(t)),0),[a,o,s,c]=e.bounds.subarray(r*4,r*4+4),l=0,u=-1/0;for(let n=e.starts[r];n<e.starts[r+1];n++){let e=t.getX(n),r=-t.getZ(n);(e<a-1||e>s+1||r<o-1||r>c+1)&&l++,u=Math.max(u,t.getY(n))}let d=e=>Math.round(e*10)/10;return{i:r,height:d(n.height),minHeight:d(n.minHeight),estimated:n.estimated,area:d(i),width:d(s-a),depth:d(c-o),points:n.poly.outer.length,holes:n.poly.holes.length,e:d((a+s)/2),n:d((o+c)/2),ground:d(e.buildingGround[r]),stray:l,yMax:d(u)}}),r=[0,5,10,20,40,80,150,300,1e9],i=r.slice(0,-1).map((e,t)=>({from:e,to:r[t+1],count:n.filter(n=>n.height>=e&&n.height<r[t+1]).length})),a=e=>[...n].sort((t,n)=>e(n)-e(t)).slice(0,15),o=n.filter(e=>e.area>1500).flatMap(e=>{let t=Op(this.grid,this.specs[e.i].poly);return t?[{height:e.height,area:e.area,e:e.e,n:e.n,bump:Math.round(t.bump*10)/10,hill:t.hill}]:[]}).sort((e,t)=>t.bump-e.bump),s=e=>e.length?[...e].sort((e,t)=>e-t)[e.length>>1]:0;return{roofBumps:this.roofBumps&&{...this.roofBumps,heights:this.roofBumps.heights.size},groundBumps:{large:o.length,over3m:o.filter(e=>e.bump>3).length,over8m:o.filter(e=>e.bump>8).length,over15m:o.filter(e=>e.bump>15).length,median:s(o.map(e=>e.bump)),top:o.slice(0,8)},count:n.length,estimated:n.filter(e=>e.estimated).length,histogram:i,tallest:a(e=>e.height),slender:a(e=>e.height/Math.sqrt(Math.max(e.area,.01))),tiny:n.filter(e=>e.area<4).length,strayBuildings:n.filter(e=>e.stray>0).length,strayExamples:n.filter(e=>e.stray>0).slice(0,10),vertexYMax:Math.max(...n.map(e=>e.yMax))}}stats(){let e=this.buildings?.build;return{minElev:this.grid.min,maxElev:this.grid.max,buildings:e?.count??0,tallest:e?.maxHeight??0,estimatedShare:e&&e.count?e.estimatedCount/e.count:0,contourInterval:this.uniforms.uInterval.value,seaShare:this.seaFraction}}get hasBuildings(){return!!this.buildings}placePin(){let[e,t]=this.pinAt,n=this.terrain.y(vd(this.grid,e,t)),r=n,i=this.buildings?.build;if(i)for(let e of this.pinned)r=Math.max(r,(i.buildingGround[e]-this.grid.min)*this.exaggeration+this.specs[e].height);let a=Math.max(this.grid.sizeM*.04,r-n+this.grid.sizeM*.02);this.pin.position.set(e,n,-t);let[o,s]=this.pin.children;o.scale.set(1,a,1),o.position.y=a/2,s.position.y=a}clearBuildings(){this.buildings&&(this.group.remove(this.buildings.mesh),this.buildings.mesh.geometry.dispose(),this.buildings.mesh.material.dispose(),this.buildings=null,this.specs=[],this.pinned=[])}dispose(){for(let e of this.overlays.splice(0))e.dispose?.();this.clearBuildings(),this.terrain.dispose(),this.overlay.dispose();for(let e of this.pin.children)e.geometry.dispose(),e.material.dispose()}};function hm(e,t){let n=new L,r=new z(t),i=new B({color:r,emissive:r,emissiveIntensity:.25,roughness:.5}),o=e*.0011,s=new q(new a(o,o,1,10),i),c=new q(new le(e*.0065,24,16),i.clone());return s.castShadow=!0,c.castShadow=!0,n.add(s,c),n.name=`pin`,n}var gm=24,_m=2.6,vm=class{ax;ay;bx;by;cells=new Map;polyCells=new Map;polys=[];tall=new Map;posts=[];postCells=new Map;constructor(e){let t=[],n=[],r=[],i=[];for(let a of e){if(a.minHeight>_m)continue;let e=this.polys.length;this.polys.push(a.poly);let o=1/0,s=1/0,c=-1/0,l=-1/0;for(let e of[a.poly.outer,...a.poly.holes])for(let a=0;a<e.length;a++){let u=e[a],d=e[(a+1)%e.length],f=t.length;t.push(u[0]),n.push(u[1]),r.push(d[0]),i.push(d[1]),bm(this.cells,Math.min(u[0],d[0]),Math.min(u[1],d[1]),Math.max(u[0],d[0]),Math.max(u[1],d[1]),f),o=Math.min(o,u[0]),s=Math.min(s,u[1]),c=Math.max(c,u[0]),l=Math.max(l,u[1])}bm(this.polyCells,o,s,c,l,e);for(let e=Math.floor(s/gm);e<=Math.floor(l/gm);e++)for(let t=Math.floor(o/gm);t<=Math.floor(c/gm);t++){let n=ym(t,e);(this.tall.get(n)??0)<a.height&&this.tall.set(n,a.height)}}this.ax=Float32Array.from(t),this.ay=Float32Array.from(n),this.bx=Float32Array.from(r),this.by=Float32Array.from(i)}push(e,t){let n=null;for(let r=0;r<2;r++){let r=!1,i=Math.floor((e.x-t)/gm),a=Math.floor((e.x+t)/gm),o=Math.floor((e.y-t)/gm),s=Math.floor((e.y+t)/gm);for(let c=o;c<=s;c++)for(let o=i;o<=a;o++){let i=this.cells.get(ym(o,c));if(i)for(let a of i){let i=this.ax[a],o=this.ay[a],s=this.bx[a]-i,c=this.by[a]-o,l=s*s+c*c;if(l<1e-8)continue;let u=((e.x-i)*s+(e.y-o)*c)/l,d=Math.max(0,Math.min(1,u)),f=e.x-(i+s*d),p=e.y-(o+c*d),m=Math.hypot(f,p);if(m>=t)continue;let h=Math.sqrt(l),g=c/h,_=-s/h,v;if(u>0&&u<1){let e=f*g+p*_;if(e<-t)continue;v=t-e}else{if(m<1e-6)continue;g=f/m,_=p/m,v=t-m}e.x+=g*v,e.y+=_*v,r=!0,(!n||v>n.depth)&&(n={nx:g,ny:_,depth:v})}}if(!r)break}if(this.posts.length){let r=this.pushPosts(e,t);r&&(!n||r.depth>n.depth)&&(n=r)}return n}addPosts(e){for(let t of e){let e=this.posts.length/3;this.posts.push(t.x,t.y,t.r),bm(this.postCells,t.x-t.r,t.y-t.r,t.x+t.r,t.y+t.r,e)}}pushPosts(e,t){let n=null;for(let r=Math.floor((e.y-t)/gm);r<=Math.floor((e.y+t)/gm);r++)for(let i=Math.floor((e.x-t)/gm);i<=Math.floor((e.x+t)/gm);i++){let a=this.postCells.get(ym(i,r));if(a)for(let r of a){let i=e.x-this.posts[r*3],a=e.y-this.posts[r*3+1],o=Math.hypot(i,a),s=t+this.posts[r*3+2]-o;if(s<=0)continue;let c=o>1e-6?i/o:1,l=o>1e-6?a/o:0;e.x+=c*s,e.y+=l*s,(!n||s>n.depth)&&(n={nx:c,ny:l,depth:s})}}return n}inside(e,t){let n=this.polyCells.get(ym(Math.floor(e/gm),Math.floor(t/gm)));if(!n)return!1;for(let r of n){let n=this.polys[r];if(Ji([e,t],n.outer)&&!n.holes.some(n=>Ji([e,t],n)))return!0}return!1}blocked(e,t,n,r){if(this.inside(e,t)||this.inside(n,r))return!0;let i=n-e,a=r-t,o=new Set;for(let s=Math.floor(Math.min(t,r)/gm);s<=Math.floor(Math.max(t,r)/gm);s++)for(let r=Math.floor(Math.min(e,n)/gm);r<=Math.floor(Math.max(e,n)/gm);r++)for(let n of this.cells.get(ym(r,s))??[]){if(o.has(n))continue;o.add(n);let r=this.bx[n]-this.ax[n],s=this.by[n]-this.ay[n],c=i*s-a*r;if(Math.abs(c)<1e-9)continue;let l=this.ax[n]-e,u=this.ay[n]-t,d=(l*s-u*r)/c,f=(l*a-u*i)/c;if(d>=0&&d<=1&&f>=0&&f<=1)return!0}return!1}tallestNear(e,t,n){let r=0;for(let i=Math.floor((t-n)/gm);i<=Math.floor((t+n)/gm);i++)for(let t=Math.floor((e-n)/gm);t<=Math.floor((e+n)/gm);t++)r=Math.max(r,this.tall.get(ym(t,i))??0);return r}};function ym(e,t){return(e+4096)*8192+(t+4096)}function bm(e,t,n,r,i,a){for(let o=Math.floor(n/gm);o<=Math.floor(i/gm);o++)for(let n=Math.floor(t/gm);n<=Math.floor(r/gm);n++){let t=ym(n,o),r=e.get(t);r?r.push(a):e.set(t,[a])}}var xm=class{sizeM;data;px=1024;constructor(e,t,n,r,i=[]){this.sizeM=r;let a=document.createElement(`canvas`);a.width=this.px,a.height=this.px;let o=a.getContext(`2d`,{willReadFrequently:!0}),s=this.px/r,c=r/2;o.setTransform(s,0,0,-s,c*s,c*s),o.fillStyle=`#fff`,o.strokeStyle=`#fff`,o.lineCap=`round`,o.lineJoin=`round`,o.beginPath();for(let t of[...e.filter(e=>e.kind===`water`).flatMap(e=>e.polys),...n])for(let e of[t.outer,...t.holes])if(!(e.length<3)){o.moveTo(e[0][0],e[0][1]);for(let t=1;t<e.length;t++)o.lineTo(e[t][0],e[t][1]);o.closePath()}o.fill(`nonzero`);for(let e of t)if(e.kind===`river`||e.kind===`canal`){o.lineWidth=e.widthM,o.beginPath(),o.moveTo(e.pts[0][0],e.pts[0][1]);for(let t=1;t<e.pts.length;t++)o.lineTo(e.pts[t][0],e.pts[t][1]);o.stroke()}if(i.length){o.fillStyle=`#000`,o.beginPath();for(let e of i){let t=e.outer;if(!(t.length<3)){o.moveTo(t[0][0],t[0][1]);for(let e=1;e<t.length;e++)o.lineTo(t[e][0],t[e][1]);o.closePath()}}o.fill(`nonzero`)}let l=o.getImageData(0,0,this.px,this.px).data;this.data=new Uint8Array(this.px*this.px);for(let e=0;e<this.data.length;e++)this.data[e]=+(l[e*4]>127)}at(e,t){let n=this.sizeM/2,r=Math.floor((e+n)/this.sizeM*this.px),i=Math.floor((n-t)/this.sizeM*this.px);return r<0||i<0||r>=this.px||i>=this.px?!1:this.data[i*this.px+r]===1}},Sm=class e{cells=new Map;segs=[];static CELL=40;constructor(t){for(let n of t)if(n.kind===`stream`)for(let t=0;t<n.pts.length-1;t++){let[r,i]=n.pts[t],[a,o]=n.pts[t+1],s=this.segs.length/5;this.segs.push(r,i,a,o,n.widthM/2);let c=e.CELL;for(let e=Math.floor((Math.min(i,o)-4)/c);e<=Math.floor((Math.max(i,o)+4)/c);e++)for(let t=Math.floor((Math.min(r,a)-4)/c);t<=Math.floor((Math.max(r,a)+4)/c);t++){let n=(t+512)*1024+e+512,r=this.cells.get(n);r?r.push(s):this.cells.set(n,[s])}}}at(t,n){let r=e.CELL,i=this.cells.get((Math.floor(t/r)+512)*1024+Math.floor(n/r)+512);if(!i)return!1;for(let e of i){let[r,i,a,o,s]=this.segs.slice(e*5,e*5+5),c=a-r,l=o-i,u=Math.max(0,Math.min(1,((t-r)*c+(n-i)*l)/(c*c+l*l||1)));if(Math.hypot(t-r-c*u,n-i-l*u)<=s+.8)return!0}return!1}},Cm=25,wm=6,Tm=.6,Em=.84,Dm=.55,Om=.45,km=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t/2},Am=e=>{let t=[];for(let n of e){let e=t[t.length-1];(!e||Math.hypot(e[0]-n[0],e[1]-n[1])>.05)&&t.push(n)}return t.length>1&&Math.hypot(t[0][0]-t[t.length-1][0],t[0][1]-t[t.length-1][1])<=.05&&t.pop(),t};function jm(e,t){let n=[];for(let r of e){if(r.kind!==`water`)continue;let e=r.cls;e!==`river`&&e!==`ocean`&&e!==`dock`&&(r.polys=r.polys.filter(r=>{let i=Am(r.outer);if(i.length<3)return!0;let a=1/0,o=-1/0,s=1/0,c=-1/0,l=0;for(let e=0;e<i.length;e++){let t=i[e],n=i[(e+1)%i.length];a=Math.min(a,t[0]),o=Math.max(o,t[0]),s=Math.min(s,t[1]),c=Math.max(c,t[1]),l+=Math.hypot(n[0]-t[0],n[1]-t[1])}if(Math.max(o-a,c-s)>Cm||a<-t+2||s<-t+2||o>t-2||c>t-2)return!0;let u=Math.abs(km(i));if(u<wm)return!0;let d=4*Math.PI*u/(l*l);if(d<Tm)return!0;let f=(a+o)/2,p=(s+c)/2,m=0;for(let e of i)m=Math.max(m,Math.hypot(e[0]-f,e[1]-p));let h=e===`swimming_pool`,g=r.holes.map(Am).filter(e=>e.length>=3);return n.push({poly:{outer:i,holes:g},cx:f,cy:p,r:m,jet:!h&&!g.length&&d>=Em&&m>=2.5,pool:h}),!1}))}return n}var Mm=new z(`#f0ebde`),Nm=new z(`#a59d8c`),Pm=new z(`#4d9bd1`),Fm=new z(`#8fd0ea`),Im=new z(`#f2f9fc`);function Lm(e,t){if(!e.length)return null;let n=[],r=[],i=(e,t,i,a)=>{for(let o of[e,t,i])n.push(o[0],o[1],-o[2]),r.push(a.r,a.g,a.b)};for(let n of e){let{outer:e,holes:r}=n.poly,a=km(e)>0?e:[...e].reverse(),o=a.map(e=>{let t=Math.hypot(e[0]-n.cx,e[1]-n.cy)||1;return[e[0]+(e[0]-n.cx)/t*Dm,e[1]+(e[1]-n.cy)/t*Dm]}),s=-1/0,c=1/0;for(let e of o){let n=t(e[0],e[1]);s=Math.max(s,n),c=Math.min(c,n)}let l=s+Om,u=c-.6,d=l-.14,f=a.length;for(let e=0;e<f;e++){let t=(e+1)%f,n=a[e],r=a[t],s=o[e],c=o[t];i([n[0],l,n[1]],[s[0],l,s[1]],[c[0],l,c[1]],Mm),i([n[0],l,n[1]],[c[0],l,c[1]],[r[0],l,r[1]],Mm),i([s[0],l,s[1]],[s[0],u,s[1]],[c[0],u,c[1]],Nm),i([s[0],l,s[1]],[c[0],u,c[1]],[c[0],l,c[1]],Nm)}let p=a.map(e=>new ke(e[0],e[1])),m=r.map(e=>km(e)<0?e:[...e].reverse()),h=[...a,...m.flat()],g=n.pool?Fm:Pm;for(let e of we.triangulateShape(p,m.map(e=>e.map(e=>new ke(e[0],e[1]))))){let[t,n,r]=[h[e[0]],h[e[1]],h[e[2]]];i([t[0],d,t[1]],[n[0],d,n[1]],[r[0],d,r[1]],g)}for(let e of m){let t=[...e].reverse();for(let e of we.triangulateShape(t.map(e=>new ke(e[0],e[1])),[])){let[n,r,a]=[t[e[0]],t[e[1]],t[e[2]]];i([n[0],l,n[1]],[r[0],l,r[1]],[a[0],l,a[1]],Mm)}}if(n.jet){let e=Math.min(2.2,n.r*.32),t=Math.max(.18,e*.22),r=Math.min(3,.8+n.r*.35);for(let a=0;a<12;a++){let o=a/12*Math.PI*2,s=(a+1)/12*Math.PI*2,c=(e,t,r)=>[n.cx+Math.cos(t)*e,r,n.cy+Math.sin(t)*e];i([n.cx,d+.03,n.cy],c(e,o,d+.03),c(e,s,d+.03),Im),i(c(t,o,d),c(t,s,d),[n.cx,d+r,n.cy],Im)}}}let a=new ve;a.setAttribute(`position`,new V(new Float32Array(n),3)),a.setAttribute(`color`,new V(new Float32Array(r),3)),a.computeVertexNormals();let o=new q(a,new B({vertexColors:!0,roughness:.75,metalness:0}));return o.receiveShadow=!0,o.castShadow=!0,o}var Rm=120,zm=.88,Bm=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t/2},Vm=e=>{let t=[];for(let n of e){let e=t[t.length-1];(!e||Math.hypot(e[0]-n[0],e[1]-n[1])>.05)&&t.push(n)}return t.length>1&&Math.hypot(t[0][0]-t[t.length-1][0],t[0][1]-t[t.length-1][1])<=.05&&t.pop(),t};function Hm(e){let t=1/0,n=1/0,r=-1/0,i=-1/0;for(let a of e)t=Math.min(t,a[0]),n=Math.min(n,a[1]),r=Math.max(r,a[0]),i=Math.max(i,a[1]);return[t,n,r,i]}function Um(e){let t=Math.abs(Bm(e)),n=null,r=1/0;for(let t=0;t<e.length;t++){let i=e[t],a=e[(t+1)%e.length],o=Math.hypot(a[0]-i[0],a[1]-i[1]);if(o<1)continue;let s=(a[0]-i[0])/o,c=(a[1]-i[1])/o,l=1/0,u=-1/0,d=1/0,f=-1/0;for(let t of e){let e=t[0]*s+t[1]*c,n=-t[0]*c+t[1]*s;l=Math.min(l,e),u=Math.max(u,e),d=Math.min(d,n),f=Math.max(f,n)}let p=(u-l)*(f-d);if(p>=r)continue;r=p;let m=(l+u)/2,h=(d+f)/2,g=m*s-h*c,_=m*c+h*s;n=u-l>=f-d?{cx:g,cy:_,ux:s,uy:c,hl:(u-l)/2,hw:(f-d)/2}:{cx:g,cy:_,ux:-c,uy:s,hl:(f-d)/2,hw:(u-l)/2}}return n&&t/r>=zm?n:null}function Wm(e,t){let n=[];for(let r of e)r.kind===`green`&&r.cls===`pitch`&&(r.polys=r.polys.filter(e=>{let r=Vm(e.outer);return r.length<3||e.holes.length||r.some(e=>Math.abs(e[0])>t-2||Math.abs(e[1])>t-2)||Math.abs(Bm(r))<Rm?!0:(n.push({outer:r,rect:Um(r),infill:[]}),!1)}));if(!n.length)return n;let r=[];for(let t of e)if(t.kind===`sand`)for(let e of t.polys)r.push([e.outer,...e.holes].map(e=>Vm(e)).filter(e=>e.length>=3));let i=e=>[...e.map(e=>[e[0],e[1]]),[e[0][0],e[0][1]]];for(let e of n){let[t,n,a,o]=Hm(e.outer),s=r.filter(e=>{if(!e.length)return!1;let[r,i,s,c]=Hm(e[0]);return s>t&&r<a&&c>n&&i<o});if(s.length)try{let t=Bi.default.union(...s.map(e=>[e.map(i)]));for(let[n,...r]of Bi.default.intersection(t,[[i(e.outer)]])){let t=Vm(n);t.length>=3&&Math.abs(Bm(t))>4&&e.infill.push({outer:t,holes:r.map(e=>Vm(e)).filter(e=>e.length>=3)})}}catch{}}return n}var Gm=new z(`#78b35f`),Km=new z(`#86bf6c`),qm=new z(`#e3bf86`),Jm=.04,Ym=.14,Xm=.22,Zm=new z(`#f3f3ec`);function Qm(e,t){if(!e.length)return null;let n=[],r=[],i=0,a=(e,t,n)=>[e,i+n,t],o=(e,t,i,a)=>{for(let o of[e,t,i])n.push(o[0],o[1],-o[2]),r.push(a.r,a.g,a.b)},s=(e,t,n,r=[])=>{let i=Bm(e)>0?e:[...e].reverse(),s=r.map(e=>Bm(e)<0?e:[...e].reverse()),c=[...i,...s.flat()];for(let e of we.triangulateShape(i.map(e=>new ke(e[0],e[1])),s.map(e=>e.map(e=>new ke(e[0],e[1]))))){let[r,i,s]=[c[e[0]],c[e[1]],c[e[2]]];o(a(r[0],r[1],t),a(i[0],i[1],t),a(s[0],s[1],t),n)}},c=(e,t,n,r,i,s)=>{o(a(e[0],e[1],i),a(t[0],t[1],i),a(n[0],n[1],i),s),o(a(e[0],e[1],i),a(n[0],n[1],i),a(r[0],r[1],i),s)},l=(e,t,n,r,i,a)=>{let o=Math.hypot(n-e,r-t)||1,s=-(r-t)/o*(i/2),l=(n-e)/o*(i/2);c([e+s,t+l],[e-s,t-l],[n-s,r-l],[n+s,r+l],a,Zm)};for(let n of e){let[e,r,a,o]=Hm(n.outer);i=-1/0;for(let n=e;n<=a+.01;n+=Math.max(2,(a-e)/12))for(let e=r;e<=o+.01;e+=Math.max(2,(o-r)/12))i=Math.max(i,t(n,e));let u=n.rect;if(u){let e=(e,t)=>[u.cx+e*u.ux-t*u.uy,u.cy+e*u.uy+t*u.ux],t=Math.max(2,Math.round(u.hl/5))*2;for(let n=0;n<t;n++){let r=-u.hl+2*u.hl*n/t,i=-u.hl+2*u.hl*(n+1)/t;c(e(r,-u.hw),e(i,-u.hw),e(i,u.hw),e(r,u.hw),Jm,n%2?Gm:Km)}for(let e of n.infill)s(e.outer,Ym,qm,e.holes);let r=u.hl>25,i=r?.5:.25,a=Math.min(r?2:.6,u.hw*.15),o=u.hl-a,d=u.hw-a,f=[e(-o,-d),e(o,-d),e(o,d),e(-o,d)];for(let e=0;e<4;e++)l(f[e][0],f[e][1],f[(e+1)%4][0],f[(e+1)%4][1],i,Xm);let p=!n.infill.length,[m,h]=[e(0,-d),e(0,d)];if(p&&l(m[0],m[1],h[0],h[1],i,Xm),p&&r&&d>14){let e=Math.min(9,d*.3);for(let t=0;t<32;t++){let n=t/32*Math.PI*2,r=(t+1)/32*Math.PI*2;l(u.cx+Math.cos(n)*e,u.cy+Math.sin(n)*e,u.cx+Math.cos(r)*e,u.cy+Math.sin(r)*e,i,Xm)}}}else{s(n.outer,Jm,Gm);for(let e of n.infill)s(e.outer,Ym,qm,e.holes);let e=0,t=0;for(let r of n.outer)e+=r[0],t+=r[1];e/=n.outer.length,t/=n.outer.length;let r=n.outer.map(n=>{let r=Math.hypot(n[0]-e,n[1]-t)||1,i=Math.max(0,r-1.2)/r;return[e+(n[0]-e)*i,t+(n[1]-t)*i]});for(let e=0;e<r.length;e++){let t=r[e],n=r[(e+1)%r.length];l(t[0],t[1],n[0],n[1],.4,Xm)}}}let u=new ve;u.setAttribute(`position`,new V(new Float32Array(n),3)),u.setAttribute(`color`,new V(new Float32Array(r),3)),u.computeVertexNormals();let d=new B({vertexColors:!0,roughness:.95,metalness:0,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});im(d,!1);let f=new q(u,d);return f.receiveShadow=!0,f}function $m(){try{return(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`softground`)}catch{return!1}}var eh=`
uniform vec2 uTexel;
// The ground's colour, with a blend between two colours cut down to about one pixel of the screen.
vec3 sharpGround(sampler2D tex, vec2 uv, vec3 c) {
  // pixels of the picture under one pixel of the screen: from about one up, it is not stretched
  float foot = max(length(dFdx(uv) / uTexel), length(dFdy(uv) / uTexel));
  // which way the colour changes, and how much: none at all on most of the ground
  vec3 gu = textureLod(tex, uv + vec2(0.5 * uTexel.x, 0.0), 0.0).rgb - c;
  vec3 gv = textureLod(tex, uv + vec2(0.0, 0.5 * uTexel.y), 0.0).rgb - c;
  float a = dot(gu, gu);
  float b = dot(gu, gv);
  float d = dot(gv, gv);
  float edge = smoothstep(2e-4, 1e-3, a + d) * (1.0 - smoothstep(0.3, 0.8, foot));
  if (edge <= 0.0) return c;
  float th = 0.5 * atan(2.0 * b, a - d + 1e-7);
  vec2 n = vec2(cos(th), sin(th)) * 1.5 * uTexel;
  // the colours either side: whole pixels of the picture, clear of the blend at the edge (a blend
  // read there made the edge wavy)
  vec3 ca = textureLod(tex, (floor((uv - n) / uTexel) + 0.5) * uTexel, 0.0).rgb;
  vec3 cb = textureLod(tex, (floor((uv + n) / uTexel) + 0.5) * uTexel, 0.0).rgb;
  vec3 ab = cb - ca;
  float l2 = max(dot(ab, ab), 1e-6);
  // how far from one to the other, averaged a pixel of the picture along the edge either way: where
  // the picture was painted with few shades of blend (a browser that smooths with 4 samples), the
  // half-way line was wavy
  vec2 along = vec2(-n.y, n.x) / 1.5;
  vec3 m = (c + textureLod(tex, uv + along, 0.0).rgb + textureLod(tex, uv - along, 0.0).rgb) / 3.0;
  float t = clamp(dot(m - ca, ab) / l2, 0.0, 1.0);
  // the blend ran over about a pixel and a half of the picture; now over one of the screen
  float s = clamp((t - 0.5) / clamp(foot * 0.7, 1e-3, 1.0) + 0.5, 0.0, 1.0);
  // only where this pixel's own blend lies between the two colours found: where three meet, or a
  // narrow band made one of them a third colour, it is left as it was (else it showed nicks)
  float tc = clamp(dot(c - ca, ab) / l2, 0.0, 1.0);
  vec3 off = c - (ca + tc * ab);
  edge *= (1.0 - smoothstep(0.03, 0.1, dot(off, off) / l2)) * smoothstep(1e-3, 3e-3, l2);
  return c + edge * (s - tc) * ab;
}
`;function th(e,t){let n=e.onBeforeCompile,r=e.customProgramCacheKey();e.customProgramCacheKey=()=>`${r}-sharp`,e.onBeforeCompile=(r,i)=>{n.call(e,r,i),r.uniforms.uTexel={value:new ke(1/t,1/t)},r.fragmentShader=r.fragmentShader.replace(`#include <map_pars_fragment>`,`#include <map_pars_fragment>\n${eh}`).replace(`#include <map_fragment>`,`#ifdef USE_MAP
  vec4 sampledDiffuseColor = texture2D( map, vMapUv );
  sampledDiffuseColor.rgb = sharpGround( map, vMapUv, sampledDiffuseColor.rgb );
  diffuseColor *= sampledDiffuseColor;
#endif`)}}var nh=22,rh=.6,ih=e=>{let t=0;for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];t+=r[0]*i[1]-i[0]*r[1]}return t/2};function ah(e){let t=[];for(let n of e)if(n.cls===`pier`){for(let e of n.polys){if(e.outer.length<3||Math.abs(ih(e.outer))<8)continue;let n=Um(e.outer),[r,i,a,o]=Hm(e.outer),s=n?n.hw*2:Math.min(a-r,o-i);t.push({poly:e,quay:s>nh})}n.polys=[]}return t}var oh=new z(`#b08a5e`),sh=new z(`#8f6d47`),ch=new z(`#5e4630`),lh=new z(`#d9d2c3`),uh=new z(`#8f887a`);function dh(e,t){if(!e.length)return null;let n=[],r=[],i=(e,a,o,s,c)=>{let l=Math.max(Math.hypot(e[0]-a[0],e[2]-a[2]),Math.hypot(a[0]-o[0],a[2]-o[2]),Math.hypot(o[0]-e[0],o[2]-e[2])),u=(e,t)=>[(e[0]+t[0])/2,0,(e[2]+t[2])/2],d=u(e,a),f=u(a,o),p=u(o,e),m=t(e[0],e[2]),h=t(a[0],a[2]),g=t(o[0],o[2]),_=Math.max(Math.abs(t(d[0],d[2])-(m+h)/2),Math.abs(t(f[0],f[2])-(h+g)/2),Math.abs(t(p[0],p[2])-(g+m)/2),Math.abs(t((e[0]+a[0]+o[0])/3,(e[2]+a[2]+o[2])/3)-(m+h+g)/3));if(l>3&&_>.04)i(e,d,p,s,c),i(d,a,f,s,c),i(p,f,o,s,c),i(d,f,p,s,c);else for(let[t,i]of[[e,m],[a,h],[o,g]])n.push(t[0],i+c,-t[2]),r.push(s.r,s.g,s.b)};for(let t of e){let{outer:e,holes:n}=t.poly,r=ih(e)>0?e:[...e].reverse(),a=n.filter(e=>e.length>=3).map(e=>ih(e)<0?e:[...e].reverse()),o=[...r,...a.flat()],s=t.quay?lh:oh;for(let e of we.triangulateShape(r.map(e=>new ke(e[0],e[1])),a.map(e=>e.map(e=>new ke(e[0],e[1]))))){let[t,n,r]=[o[e[0]],o[e[1]],o[e[2]]];i([t[0],0,t[1]],[n[0],0,n[1]],[r[0],0,r[1]],s,.06)}let c=t.quay?uh:ch,l=.08;for(let e=0;e<r.length;e++){let t=r[e],n=r[(e+1)%r.length],a=Math.hypot(n[0]-t[0],n[1]-t[1]);if(a<.1)continue;let o=-(n[1]-t[1])/a*rh,s=(n[0]-t[0])/a*rh;i([t[0],0,t[1]],[n[0],0,n[1]],[n[0]+o,0,n[1]+s],c,l),i([t[0],0,t[1]],[n[0]+o,0,n[1]+s],[t[0]+o,0,t[1]+s],c,l)}let u=!t.quay&&Um(e);if(u){let e=.08;for(let t=-u.hl+1;t<u.hl;t+=1){let n=(e,n)=>[u.cx+(t+n)*u.ux-e*u.uy,u.cy+(t+n)*u.uy+e*u.ux],[r,a,o,s]=[n(-u.hw,0),n(-u.hw,.08),n(u.hw,.08),n(u.hw,0)];i([r[0],0,r[1]],[a[0],0,a[1]],[o[0],0,o[1]],sh,e),i([r[0],0,r[1]],[o[0],0,o[1]],[s[0],0,s[1]],sh,e)}}}let a=new ve;a.setAttribute(`position`,new V(new Float32Array(n),3)),a.setAttribute(`color`,new V(new Float32Array(r),3)),a.computeVertexNormals();let o=new q(a,new B({vertexColors:!0,roughness:.9,metalness:0,side:2,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));return o.receiveShadow=!0,o}var fh=[[`Brandenburg Gate`,52.5163,13.3777],[`TV Tower`,52.5208,13.4094],[`Reichstag`,52.5186,13.3762],[`Victory Column`,52.5145,13.3501],[`Elbphilharmonie`,53.5413,9.9841],[`St. Michael's Church`,53.5484,9.9788],[`Hamburg City Hall`,53.5503,9.992],[`Frauenkirche`,48.1386,11.5736],[`New Town Hall`,48.1374,11.5755],[`Cologne Cathedral`,50.9413,6.9583],[`Römer`,50.1106,8.6821],[`Main Tower`,50.1124,8.6722],[`New Palace`,48.7785,9.18],[`Imperial Castle`,49.4579,11.0758],[`Freiburg Minster`,47.9955,7.853],[`St. Stephen's Cathedral`,48.2085,16.3731],[`Giant Ferris Wheel`,48.2166,16.3959],[`Grossmünster`,47.3701,8.5441],[`Arc de Triomphe`,48.8738,2.295],[`Eiffel Tower`,48.8584,2.2945],[`Notre-Dame`,48.853,2.3499],[`Louvre`,48.8606,2.3376],[`Sacré-Cœur`,48.8867,2.3431],[`Big Ben`,51.5007,-.1246],[`Tower Bridge`,51.5055,-.0754],[`Buckingham Palace`,51.5014,-.1419],[`St Paul's Cathedral`,51.5138,-.0984],[`London Eye`,51.5033,-.1196],[`Royal Palace`,52.3731,4.8913],[`Rijksmuseum`,52.36,4.8852],[`Brussels Town Hall`,50.8465,4.3524],[`Atomium`,50.8949,4.3415],[`Royal Palace`,40.418,-3.7143],[`Puerta de Alcalá`,40.42,-3.6888],[`Sagrada Família`,41.4036,2.1744],[`Belém Tower`,38.6916,-9.216],[`Colosseum`,41.8902,12.4922],[`Pantheon`,41.8986,12.4769],[`St. Peter's Basilica`,41.9022,12.4539],[`Trevi Fountain`,41.9009,12.4833],[`Milan Cathedral`,45.4641,9.1919],[`Charles Bridge`,50.0865,14.4114],[`Prague Castle`,50.0909,14.4005],[`Palace of Culture and Science`,52.2319,21.0067],[`The Little Mermaid`,55.6929,12.5993],[`Stockholm City Hall`,59.3275,18.0546],[`Royal Palace`,59.3268,18.0717],[`Opera House`,59.9075,10.7531],[`Helsinki Cathedral`,60.1704,24.9522],[`The Spire`,53.3498,-6.2603],[`Trinity College`,53.3438,-6.2546],[`Hagia Sophia`,41.0086,28.9802],[`Blue Mosque`,41.0054,28.9768],[`Galata Tower`,41.0256,28.9741],[`Parthenon`,37.9715,23.7267],[`Empire State Building`,40.7484,-73.9857],[`Times Square`,40.758,-73.9855],[`Statue of Liberty`,40.6892,-74.0445],[`Brooklyn Bridge`,40.7061,-73.9969],[`Hollywood Sign`,34.1341,-118.3215],[`Los Angeles City Hall`,34.0537,-118.2427],[`Willis Tower`,41.8789,-87.6359],[`Cloud Gate`,41.8827,-87.6233],[`Golden Gate Bridge`,37.8199,-122.4783],[`Coit Tower`,37.8024,-122.4058],[`Transamerica Pyramid`,37.7952,-122.4028],[`Space Needle`,47.6205,-122.3493],[`Massachusetts State House`,42.3588,-71.0638],[`White House`,38.8977,-77.0365],[`United States Capitol`,38.8899,-77.0091],[`Washington Monument`,38.8895,-77.0353],[`Lincoln Memorial`,38.8893,-77.0502],[`Freedom Tower`,25.7801,-80.1897],[`CN Tower`,43.6426,-79.3871],[`Parliament Hill`,45.4236,-75.7009],[`Notre-Dame Basilica`,45.5045,-73.5561],[`Canada Place`,49.2888,-123.1111],[`Angel of Independence`,19.427,-99.1677],[`Metropolitan Cathedral`,19.4345,-99.1332],[`Palacio de Bellas Artes`,19.4352,-99.1412],[`Christ the Redeemer`,-22.9519,-43.2105],[`Maracanã`,-22.9121,-43.2302],[`MASP`,-23.5614,-46.6559],[`Sé Cathedral`,-23.5513,-46.6344],[`Obelisk`,-34.6037,-58.3816],[`Casa Rosada`,-34.6081,-58.3703],[`Tokyo Tower`,35.6586,139.7454],[`Shibuya Crossing`,35.6595,139.7005],[`Tokyo Skytree`,35.7101,139.8107],[`Sensō-ji`,35.7148,139.7967],[`Osaka Castle`,34.6873,135.5262],[`Gyeongbokgung Palace`,37.5796,126.977],[`N Seoul Tower`,37.5512,126.9882],[`Tiananmen`,39.9087,116.3975],[`Temple of Heaven`,39.8822,116.4066],[`Oriental Pearl Tower`,31.2397,121.4998],[`Clock Tower`,22.2936,114.1695],[`Marina Bay Sands`,1.2834,103.8607],[`Merlion`,1.2868,103.8545],[`Grand Palace`,13.75,100.4913],[`Wat Arun`,13.7437,100.4888],[`Gateway of India`,18.922,72.8347],[`India Gate`,28.6129,77.2295],[`Red Fort`,28.6562,77.241],[`Burj Khalifa`,25.1972,55.2744],[`Cairo Tower`,30.0459,31.2243],[`Great Pyramid of Giza`,29.9792,31.1342],[`Castle of Good Hope`,-33.9259,18.4279],[`KICC`,-1.2889,36.8231],[`Sydney Opera House`,-33.8568,151.2153],[`Sydney Harbour Bridge`,-33.8523,151.2108],[`Flinders Street Station`,-37.8183,144.9671]];function ph(e,t){let n=[];for(let[r,i,a]of fh){if(Math.abs(i-e.center.lat)>.05)continue;let[o,s]=e.toLocal(a,i);Math.abs(o)<t&&Math.abs(s)<t&&n.push({name:r,x:o,y:s})}return n}var mh=[`#e9e2d3`,`#d9cfc0`,`#c9b9a6`,`#b9a394`,`#cfd3d6`,`#b4bcc2`,`#d6b9a0`,`#c98f78`,`#a8b3a0`,`#e3d8b8`].map(e=>new z(e));function hh(e,t,n){let r=n<.15,i=5+14*e,a=(r?.36:.46)+.16*t,o=(r?.3:.36)+.12*(n*7%1);return new z().setHSL(i/360,a,o,me)}var gh=(e,t,n)=>Math.min(n,Math.max(t,e));function _h(e){let t={h:0,s:0,l:0};return new z().setRGB(e[0]/255,e[1]/255,e[2]/255,me).getHSL(t,me),t}var vh={h:20.6,s:.158,l:.567};function yh(e,t,n,r){let i=hh(t,n,r);if(e.share*e.n<3)return i;let a={h:0,s:0,l:0};i.getHSL(a,me);let o=_h(e.red),s=gh((o.h*360-vh.h+540)%360-180,-8,8),c=gh((o.l-vh.l)*.5,-.06,.06);return new z().setHSL(((a.h*360+s)%360+360)%360/360,a.s,gh(a.l+c,.2,.6),me)}function bh(e,t){let n=_h(e),r=gh(.54+(n.l-.58)*1.2+(t-.5)*.08,.36,.84);return new z().setHSL(n.h,Math.min(.06,n.s*.6),r,me)}var xh=[`#efe8da`,`#e8dfcb`,`#f2ede3`,`#e4d9c4`,`#ebe2cf`,`#e1d8ca`].map(e=>new z(e)),Sh=15,Ch=25,wh=.15;function Th(e,t){return e>35&&e<62&&t>-10.5&&t<32&&!(e>49.8&&t<1.8)}var Eh=80,Dh=400,Oh=6,kh=12,Ah=15;function jh(e){let t=e.toLowerCase(),n=/^#([0-9a-f])[0-9a-f]([0-9a-f])[0-9a-f]([0-9a-f])[0-9a-f]$/.exec(t);return n?n[1]+n[2]+n[3]:t}function Mh(e){return e.length===3?`#${e[0]}8${e[1]}8${e[2]}8`:e}function Nh(e,t){let n={h:0,s:0,l:0};e.getHSL(n,t);let r=Math.min(n.s,.42),i=Math.min(.86,Math.max(.42,n.l*.8+.16));return new z().setHSL(n.h,r,i,t)}function Ph(e,t=jh(e)){let n=new z(e),r={h:0,s:0,l:0};n.getHSL(r);let i=r.h*360,a=!(r.s>.22&&i>75&&i<300);return{colour:Nh(n),spreads:a,key:t}}function Fh(e,t){let n=(Math.imul(e,2654435761)^Math.imul(t,2246822507))>>>0;return n=Math.imul(n^n>>>15,739982445)>>>0,n=Math.imul(n^n>>>12,695872825)>>>0,((n^n>>>15)>>>0)/4294967296}function Ih(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619)>>>0;return Fh(t,e.length)}function Lh(e,t,n=()=>!0,r=null){let i=new Map,a=new Map,o=new Map,s=e=>{let n=o.get(e);return n||o.set(e,n=Ef(t,e)),n},c=e.map(e=>{let t=e.colour.toLowerCase(),n=jh(t),r=i.get(t);r||i.set(t,r=Ph(t,n));let o=a.get(n);o||a.set(n,o=Ph(Mh(n),n));let c=e.tile??``,[l,u]=s(c).at(e.x,e.y);return{x:l,y:u,own:r,shade:o,tall:e.height>=25,tile:c}}),l=new Map;for(let[t,n]of e.entries())n.id&&l.set(n.id,c[t].own);let u=e=>e.shade.spreads&&!e.tall,d=new Map,f=new Map,p=(e,t)=>(e+512)*1024+t+512,m=(e,t)=>{let n=c[t],r=e.get(n.tile);r||e.set(n.tile,r=new Map);let i=p(Math.floor(n.x/Eh),Math.floor(n.y/Eh)),a=r.get(i);a?a.push(t):r.set(i,[t])};c.forEach((e,t)=>{m(d,t),u(e)&&m(f,t)});let h=new Map,g=e=>Math.round(e*1e3),_=(e,t)=>{let[n,r]=[c[e.i],c[t.i]];return g(e.d)-g(t.d)||g(n.x)-g(r.x)||g(n.y)-g(r.y)||(n.own.key<r.own.key?-1:+(n.own.key>r.own.key))},v=new Map,y=e=>{let t=v.get(e);if(!t){t={mix:new Map,n:0};for(let n of c)u(n)&&n.tile===e&&(t.mix.set(n.shade,(t.mix.get(n.shade)??0)+1),t.n++);v.set(e,t)}return t},b=(e,t)=>{let n=[...e].sort((e,t)=>e[0].key<t[0].key?-1:+(e[0].key>t[0].key)),r=0;for(let[,e]of n)r+=e*e;let i=t*r;for(let[e,t]of n)if(i-=t*t,i<=0)return e;return n[0][0]},x={mapped:0,neighbours:0,square:0,plain:0,houses:0,satellite:0,satelliteRed:0},S=Math.ceil(Dh/Eh),C=(e,n,r,i,a)=>{let o=r?l.get(r):void 0;if(o)return{colour:o.colour,how:`mapped`};let u=t.toLngLat(e,n),m=Math.round(u.lat*1e5),g=Math.round(u.lon*1e5),v=a??(r?Ih(r):Fh(m,g)),[x,C]=s(i).at(e,n),w=Math.floor(x/Eh),T=Math.floor(C/Eh),E=null,D=d.get(i)??h;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++)for(let n of D.get(p(w+t,T+e))??[]){let e={d:Math.hypot(c[n].x-x,c[n].y-C),i:n};e.d<2.5&&(!E||_(e,E)<0)&&(E=e)}if(E)return{colour:c[E.i].own.colour,how:`mapped`};let O=f.get(i)??h,k=[];for(let e=0;e<=S;e++){for(let t=-e;t<=e;t++)for(let n=-e;n<=e;n++)if(Math.max(Math.abs(n),Math.abs(t))===e)for(let e of O.get(p(w+n,T+t))??[]){let t=Math.hypot(c[e].x-x,c[e].y-C);t<=Dh&&k.push({d:t,i:e})}let t=0;for(let{d:n}of k)n<=e*Eh&&t++;if(t>=kh)break}k.sort(_);let A=new Map,ee=0;for(let{i:e}of k){let t=c[e];if(A.set(t.shade,(A.get(t.shade)??0)+1),++ee>=kh)break}if(ee>=Oh)return{colour:b(A,v).colour,how:`neighbours`};let j=y(i);return j.n>=Ah&&Fh(g,m)<.6?{colour:b(j.mix,v).colour,how:`square`}:{colour:mh[Math.floor(v*mh.length)],how:`plain`}};return{counts:x,at(e,t,n,r=``){let i=C(e,t,n,r);return x[i.how]++,i.colour},house(e,i,a){let o=t.toLngLat(e,i),c=a.tile??``;if(a.height>Sh)return null;let l=Th(o.lat,o.lon)&&n(c),u=r?.houses(o.lon,o.lat)??null;if(!l&&!u)return null;let d=(a.whole??a.poly).outer,f=Math.abs(Vi(d))*s(c).area;if(f<Ch||f>600)return null;let p=(Math.floor((a.id?Ih(a.id):0)*2147483647)^Math.imul(d.length,2654435761))>>>0,m=Fh(Math.round(f*10),p),h=C(e,i,a.id,c,l?m:void 0);if(h.how===`mapped`)return null;x[h.how]++,l&&x.houses++;let g=Fh(p,Math.round(f*10)),[_,v]=[Fh(g*4294967296,p),Fh(p^1540483477,Math.round(f))],y;return u?(x.satellite++,Fh(p^1759714724,Math.round(f*10))<u.share?(x.satelliteRed++,y=yh(u,m,_,v)):y=bh(u.other,g),l||(y=Nh(y,me))):y=hh(m,_,v),{walls:l&&h.how===`plain`?xh[Math.floor(g*xh.length)]:h.colour,roof:y,pitched:l}}}}var Rh=45,zh=160,Bh=9,Vh=4,Hh=80;function Uh(e,t){let n=(Math.imul(e,2654435761)^Math.imul(t,2246822507))>>>0;return n=Math.imul(n^n>>>15,739982445)>>>0,((n^n>>>13)>>>0)/4294967296}function Wh(e,t,n,r){let i=new Map,a=e=>{let t=i.get(e);return t||i.set(e,t=Ef(n,e)),t},o=new Map,s=(e,t,n)=>`${e}|${Math.floor(t/Hh)}|${Math.floor(n/Hh)}`,c=[];t.forEach((e,t)=>{if(e.area<Rh)return;c[t]=a(e.tile).at(e.x,e.y);let n=s(e.tile,c[t][0],c[t][1]),r=o.get(n);r?r.push(t):o.set(n,[t])});let l={mapped:0,neighbours:0,village:0,low:0},u=Math.ceil(zh/Hh),d=[];e.forEach((e,n)=>{if(e.heightKnown)return void l.mapped++;let i=e.tile??``,f=a(i),p=(e.whole??e.poly).outer,m=Yi(p),[h,g]=f.at(...m),_=Math.abs(Vi(p))*f.area;if(_<Rh)return void l.low++;let v=Uh(Math.round(_*10),p.length),y=[];for(let e=-2;e<=u;e++)for(let n=-2;n<=u;n++)for(let r of o.get(s(i,h+n*Hh,g+e*Hh))??[]){let e=Math.hypot(c[r][0]-h,c[r][1]-g);e<=zh&&y.push({d:e,h:t[r].height})}if(y.length<Vh){if(_<=600&&r?.(i,m[0],m[1])){d.push([n,Math.round((6+2.5*v)*10)/10]),l.village++;return}l.low++;return}y.sort((e,t)=>Math.round(e.d*1e3)-Math.round(t.d*1e3)||e.h-t.h);let b=y.slice(0,Bh).map(e=>e.h).sort((e,t)=>e-t),x=b[b.length>>1];if(x<=e.height)return void l.low++;d.push([n,Math.round(x*(.88+.24*v)*10)/10]),l.neighbours++});for(let[t,n]of d)e[t].height=n;return l}var Gh=10,Kh=120;function qh(e,t,n,r){let i=new Float32Array(e.length),a=new Float32Array(e.length);for(let a=0;a<t;a++)for(let o=0;o<t;o++){let s=e[a*t+o];for(let i=Math.max(0,o-n);i<=Math.min(t-1,o+n);i++)s=r(s,e[a*t+i]);i[a*t+o]=s}for(let e=0;e<t;e++)for(let o=0;o<t;o++){let s=i[e*t+o];for(let a=Math.max(0,e-n);a<=Math.min(t-1,e+n);a++)s=r(s,i[a*t+o]);a[e*t+o]=s}return a}function Jh(e,t,n){let{n:r,sizeM:i,elev:a}=e,o=i/(r-1),s=i/2,c=n?.length?ca(n,i,1024):null,l=new Uint8Array(a.length);if(c)for(let e=0;e<r;e++)for(let t=0;t<r;t++)oa(c,-s+t*o,-s+e*o)&&(l[e*r+t]=1,a[e*r+t]=0);let u=new Uint8Array(a.length);for(let e of t){let t=1/0,n=1/0,i=-1/0,a=-1/0;for(let[r,o]of e.poly.outer)t=Math.min(t,r),n=Math.min(n,o),i=Math.max(i,r),a=Math.max(a,o);let c=Math.max(0,Math.floor((t-Kh+s)/o)),l=Math.min(r-1,Math.ceil((i+Kh+s)/o)),d=Math.max(0,Math.floor((n-Kh+s)/o)),f=Math.min(r-1,Math.ceil((a+Kh+s)/o));for(let e=d;e<=f;e++)for(let t=c;t<=l;t++)u[e*r+t]=1}let d=qh(qh(a,r,Gh,Math.min),r,Gh,Math.max),f=0,p=0,m=Float32Array.from(a);for(let e=0;e<a.length;e++){if(!u[e]||l[e])continue;let t=a[e]-d[e];t<.5||(m[e]=d[e],f++,p=Math.max(p,t))}let h=1/0,g=-1/0;for(let e=0;e<r;e++)for(let t=0;t<r;t++){let n=e*r+t,i=m[n];if(u[n]&&!l[n]&&t>0&&e>0&&t<r-1&&e<r-1){let n=0;for(let i=-1;i<=1;i++)for(let a=-1;a<=1;a++)n+=m[(e+i)*r+t+a];i=n/9}a[n]=i,h=Math.min(h,i),g=Math.max(g,i)}return e.min=h,e.max=g,{lowered:f,most:p}}var Yh={motorway:0,trunk:0,primary:1,secondary:2,tertiary:3},Xh=110,Zh=480,Qh=60;function $h(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.transportation_name;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==2)continue;let c=Yh[String(s.properties.class??``)],l=String(s.properties[`name:latin`]??s.properties.name??``).trim();if(c!==void 0&&l)for(let o of s.loadGeometry()){let s=[];for(let n of o){let r=(i.x+n.x/e.extent)/a*360-180,o=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+n.y/e.extent)/a)))*180/Math.PI;s.push(t.toLocal(r,o))}if(s.length<2)continue;let u=0,d=[0];for(let e=1;e<s.length;e++)u+=Math.hypot(s[e][0]-s[e-1][0],s[e][1]-s[e-1][1]),d.push(u);if(u<60)continue;let f=1;for(;f<s.length-1&&d[f]<u/2;)f++;let[p,m]=s[f-1],[h,g]=s[f],_=d[f]-d[f-1]||1,v=(u/2-d[f-1])/_,y=p+(h-p)*v,b=m+(g-m)*v;Math.abs(y)>n-20||Math.abs(b)>n-20||r.push({name:l,x:y,y:b,angle:Math.atan2(g-m,h-p),room:u,rank:c})}}}r.sort((e,t)=>e.rank-t.rank||t.room-e.room);let i=[];for(let e of r){if(i.length>=Qh)break;i.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<(t.name===e.name?Zh:Xh))||i.push(e)}return i}function eg(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.transportation_name;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==2)continue;let c=String(s.properties[`name:latin`]??s.properties.name??``).trim();if(c)for(let o of s.loadGeometry()){let s=[];for(let n of o){let r=(i.x+n.x/e.extent)/a*360-180,o=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+n.y/e.extent)/a)))*180/Math.PI;s.push(t.toLocal(r,o))}s.length>=2&&s.some(([e,t])=>Math.abs(e)<n+60&&Math.abs(t)<n+60)&&r.push({name:c,pts:s})}}}return r}var tg=900,ng=70,rg=.1,ig=.24,ag=`3da-homes`;function og(e){let t=0;for(let n=0,r=e.length-1;n<e.length;r=n++)t+=(e[r][0]+e[n][0])*(e[r][1]-e[n][1]);return Math.abs(t)/2}function sg(e){let t=0,n=0;for(let r of e)t+=r[0],n+=r[1];return[t/e.length,n/e.length]}function cg(e){let t=2166136261;for(let n=0;n<e.length;n++)t=Math.imul(t^e.charCodeAt(n),16777619);return(t>>>0)%1e3/1e3}function lg(e){let t=e<1e3?10:e<1e4?100:1e3;return Math.max(t,Math.round(e/t)*t)}var ug=class{half;cell;n;cells;constructor(e,t){this.half=e,this.cell=t,this.n=Math.ceil(2*e/t),this.cells=new Float32Array(this.n*this.n)}index(e,t){let n=Math.floor((e+this.half)/this.cell),r=Math.floor((t+this.half)/this.cell);return n<0||r<0||n>=this.n||r>=this.n?-1:r*this.n+n}add(e,t,n=1){let r=this.index(e,t);r>=0&&(this.cells[r]+=n)}addLine(e,t,n=1){for(let r=1;r<e.length;r++){let[i,a]=e[r-1],[o,s]=e[r],c=Math.max(1,Math.ceil(Math.hypot(o-i,s-a)/t));for(let e=0;e<c;e++)this.add(i+(o-i)*e/c,a+(s-a)*e/c,n)}}sums=null;around(e,t,n){let r=this.n;if(!this.sums){let e=new Float64Array((r+1)*(r+1));for(let t=0;t<r;t++){let n=0;for(let i=0;i<r;i++)n+=this.cells[t*r+i],e[(t+1)*(r+1)+i+1]=e[t*(r+1)+i+1]+n}this.sums=e}let i=e=>Math.max(0,Math.min(r,e)),a=i(Math.floor((e-n+this.half)/this.cell)),o=i(Math.floor((e+n+this.half)/this.cell)+1),s=i(Math.floor((t-n+this.half)/this.cell)),c=i(Math.floor((t+n+this.half)/this.cell)+1),l=this.sums,u=r+1;return l[c*u+o]-l[s*u+o]-l[c*u+a]+l[s*u+a]}},dg=class{cells=new Map;constructor(e){for(let t of e)for(let e=1;e<t.pts.length;e++){let[n,r]=t.pts[e-1],[i,a]=t.pts[e],o=[n,r,i,a,t.name];for(let e=Math.floor(Math.min(n,i)/60);e<=Math.floor(Math.max(n,i)/60);e++)for(let t=Math.floor(Math.min(r,a)/60);t<=Math.floor(Math.max(r,a)/60);t++){let n=`${e},${t}`,r=this.cells.get(n);r?r.push(o):this.cells.set(n,[o])}}}nearest(e,t){let n=60,r=``,i=Math.floor(e/60),a=Math.floor(t/60);for(let o=i-1;o<=i+1;o++)for(let i=a-1;i<=a+1;i++)for(let[a,s,c,l,u]of this.cells.get(`${o},${i}`)??[]){let i=c-a,o=l-s,d=Math.max(0,Math.min(1,((e-a)*i+(t-s)*o)/(i*i+o*o||1))),f=Math.hypot(a+i*d-e,s+o*d-t);f<n&&(n=f,r=u)}return r}};function fg(e,t,n){let r=!1,i=1/0;for(let a=0,o=e.length-1;a<e.length;o=a++){let[s,c]=e[o],[l,u]=e[a];c>n!=u>n&&t<(l-s)*(n-c)/(u-c)+s&&(r=!r);let d=l-s,f=u-c,p=Math.max(0,Math.min(1,((t-s)*d+(n-c)*f)/(d*d+f*f||1)));i=Math.min(i,Math.hypot(s+d*p-t,c+f*p-n))}return r?0:i}function pg(e){return Math.max(1,Math.round(e/3.5))}function mg(e,t){return e<35?null:t>=3&&e>=80?{kind:`flats`,units:Math.min(400,Math.max(2,Math.round(e*t*.8/ng)))}:e<=300?{kind:`house`,units:1}:null}function hg(e,t){let{half:n}=t,r=new ug(n,25),i=new ug(n,25);for(let t of e){let e=og(t.poly.outer),[n,a]=sg(t.poly.outer);r.add(n,a,e),e>1500&&pg(t.height)<=2&&i.add(n,a,e)}let a=new ug(n,25),o=new ug(n,25);for(let e of t.areas){let t=e.kind===`water`?o:e.kind===`green`||e.kind===`forest`?a:null;if(t)for(let n of e.polys)t.addLine([...n.outer,n.outer[0]],15)}let s=new ug(n,25);for(let e of t.lines){let t=e.kind===`motorway`?3:e.kind===`primary`?1.5:e.kind===`rail`?2:0;t&&s.addLine(e.pts,10,t)}let c=new ug(n,50);for(let[e,n]of t.sights)c.add(e,n);let l=[];for(let u of e){let e=og(u.poly.outer)-u.poly.holes.reduce((e,t)=>e+og(t),0),d=pg(u.height),f=mg(e,d);if(!f||u.height>25&&u.height/Math.sqrt(e)>1.9)continue;let[p,m]=sg(u.poly.outer);if(Math.abs(p)>n-10||Math.abs(m)>n-10||t.keepClear.some(([e,t])=>Math.hypot(e-p,t-m)<40||Math.hypot(e-p,t-m)<200&&fg(u.poly.outer,e,t)<20))continue;let h=r.around(p,m,200)/16e4,g=2.2*Math.min(h,.6)+(a.around(p,m,120)>0?.35:0)+(o.around(p,m,150)>0?.45:0)+Math.min(c.around(p,m,500),3)*.2-(s.around(p,m,30)>0?.45:0)-Math.min(i.around(p,m,200)/16e4,.3)*2+cg(u.id||`${Math.round(p)},${Math.round(m)}`)*.15;l.push({id:u.id??``,x:p,y:m,poly:u.poly,...f,floors:d,price:0,whole:0,street:``,worth:g})}if(l.filter(e=>e.kind===`flats`).length<10)for(let e of l){let t=og(e.poly.outer)*e.floors;e.kind===`house`&&t>=160&&Object.assign(e,{kind:`flats`,units:Math.max(2,Math.round(t*.8/ng)),inHouse:!0})}let u=[...l].sort((e,t)=>e.worth-t.worth);u.forEach((e,t)=>{let n=tg*(.75*4**(u.length>1?t/(u.length-1):.5))*(.92+cg(`${e.id}p`)*.16);e.kind===`flats`?(e.price=lg(n),e.whole=lg(n*e.units)):e.price=e.whole=lg(n*Math.max(1,og(e.poly.outer)*e.floors/ng)*1.2)});let d=new dg(t.streets);for(let e of l)e.street=d.nearest(e.x,e.y);return l.map(({worth:e,...t})=>t)}function gg(e,t){return t===`flat`||e.homes.length>=(t===`house`?3:6)}function _g(e){let t=e===`house`?3:6;return H.opensAfter(t,e===`house`)}var vg=[{name:`white`,hex:`#f2efe8`},{name:`cream`,hex:`#efe2bd`},{name:`yellow`,hex:`#e8c35a`},{name:`terracotta`,hex:`#c9714a`},{name:`red`,hex:`#a8423a`},{name:`green`,hex:`#8fae86`},{name:`blue`,hex:`#7ea3c4`},{name:`grey`,hex:`#8a8f96`}];function yg(e){let t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,`0`)}-${String(t.getDate()).padStart(2,`0`)}`}var bg={flat:`f`,house:`h`,building:`b`},xg=864e5;function Sg(e){let t=[],n=[],r=(e,t)=>{let n=e.indexOf(t);return n>=0?n:e.push(t)-1},i={v:2,d:e.paidDay,s:t,p:n,h:e.homes.map(e=>[e.id,Math.round(e.lat*1e5)/1e5,Math.round(e.lon*1e5)/1e5,bg[e.kind],e.paid,r(t,e.street),r(n,e.place),Math.floor(e.at/xg),...e.colour?[e.colour]:[]]),r:2,o:e.homes.flatMap((e,t)=>e.old?[t]:[])};return JSON.stringify(i)}function Cg(e,t=Date.now()){let n=(e,t)=>{if(!e||typeof e!=`object`)return null;let n=e;return typeof n.id!=`string`||![`flat`,`house`,`building`].includes(n.kind??``)||typeof n.lat!=`number`||!Number.isFinite(n.lat)||Math.abs(n.lat)>90||typeof n.lon!=`number`||!Number.isFinite(n.lon)||Math.abs(n.lon)>180||typeof n.paid!=`number`||!Number.isSafeInteger(n.paid)||n.paid<0||typeof n.at!=`number`||!Number.isFinite(n.at)||!Number.isFinite(new Date(n.at).getTime())?null:{id:n.id,lat:n.lat,lon:n.lon,kind:n.kind,paid:n.paid,rent:Dg(n.paid,t),...t?{old:!0}:{},street:typeof n.street==`string`?n.street:``,place:typeof n.place==`string`?n.place:``,at:n.at,...typeof n.colour==`string`&&/^#[0-9a-f]{6}$/i.test(n.colour)?{colour:n.colour}:{}}};try{let r=JSON.parse(e??``);if(r&&r.v===2&&Array.isArray(r.h)){let e={b:`building`,h:`house`,f:`flat`},i=r.r===2?new Set(Array.isArray(r.o)?r.o:[]):null;return{v:1,homes:r.h.flatMap((t,a)=>{if(!Array.isArray(t))return[];let[o,s,c,l,u,d,f,p,m]=t,h=n({id:o,lat:s,lon:c,kind:e[l],paid:u,colour:m,street:Array.isArray(r.s)?r.s[d]:``,place:Array.isArray(r.p)?r.p[f]:``,at:typeof p==`number`?p*xg:NaN},!i||i.has(a));return h?[h]:[]}),paidDay:typeof r.d==`string`?r.d:yg(t)}}if(r&&r.v===1&&Array.isArray(r.homes))return{v:1,homes:r.homes.flatMap(e=>{let t=n(e,!0);return t?[t]:[]}),paidDay:typeof r.paidDay==`string`?r.paidDay:yg(Number.isFinite(r.paidUntil)?r.paidUntil:t)}}catch{}return{v:1,homes:[],paidDay:yg(t)}}function wg(){try{return Cg(localStorage.getItem(ag))}catch{return Cg(null)}}function Tg(e){try{localStorage.setItem(ag,Sg(e))}catch{}}function Eg(e,t){let n=3+Math.min(10,Math.max(1,t));return e>0?n/(e+n):1}function Dg(e,t=!1){return Math.max(1,Math.round(e*(t?ig:rg)))}function Og(e,t,n){let r=new Map;for(let i of e.homes){let[e,a]=n(i.lon,i.lat),o=null,s=1/0,c=null,l=4;for(let n of t){if(r.has(n))continue;let t=Math.hypot(n.x-e,n.y-a);i.id&&n.id===i.id&&t<30&&t<s&&(o=n,s=t),t<l&&(c=n,l=t)}let u=o??c;u&&r.set(u,i)}return r}function kg(e,t,n){let r=e[0],i=1/0;for(let a=0,o=e.length-1;a<e.length;o=a++){let[s,c]=e[o],[l,u]=e[a],d=l-s,f=u-c,p=Math.max(0,Math.min(1,((t-s)*d+(n-c)*f)/(d*d+f*f||1))),m=s+d*p,h=c+f*p,g=Math.hypot(m-t,h-n);g<i&&(i=g,r=[m,h])}return r}var Ag=.5;function jg(e,t,n){let[r,i]=t,[a,o]=kg(e,r,i),s=Math.hypot(a-r,o-i),c=[r,i];for(let e=Ag;e<s;e+=Ag){let t=r+(a-r)*e/s,l=i+(o-i)*e/s;if(!n(t,l))break;c=[t,l]}return c}var Mg=3.4,Ng=7,Pg=1.1,Fg=3.4,Ig=1.7;function Lg(e,t){return(e>47.3&&e<55.1&&t>5.9&&t<15||e>46.4&&e<49&&t>9.5&&t<17.2)&&!(t>12.2&&e>48.6&&e<50.75)?`U`:`M`}var Rg=new Map;function zg(e){let t=Rg.get(e);if(t)return t;let n=document.createElement(`canvas`);n.width=n.height=128;let r=n.getContext(`2d`);return r.beginPath(),r.arc(64,64,62,0,Math.PI*2),r.fillStyle=`#16181c`,r.fill(),r.beginPath(),r.arc(64,64,52,0,Math.PI*2),r.fillStyle=`#1f6fd6`,r.fill(),r.fillStyle=`#ffffff`,r.font=`900 78px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillText(e,64,69),Rg.set(e,n),n}var Bg=null;function Vg(){if(Bg)return Bg;let e=document.createElement(`canvas`);e.width=64,e.height=128;let t=e.getContext(`2d`);for(let n=0;n<11;n++){let r=n/10,i=Math.round(168-r*140);t.fillStyle=`rgb(${i},${i},${Math.round(i*1.06)})`,t.fillRect(0,n*e.height/11,e.width,e.height/11+1),t.fillStyle=`rgba(0,0,0,${.25+r*.2})`,t.fillRect(0,n*e.height/11,e.width,2)}return Bg=new Pe(e),Bg.colorSpace=me,Bg}var Hg=new B({color:`#8d9198`,roughness:.8}),Ug=new B({color:`#3a3e45`,roughness:.7}),Wg=new Map,Gg=null;function Kg(e,t,n,r){let i=2.5,a=n.nearest(e,t,40,`drive`);if(!a){let r=n.nearest(e,t,60,`any`),[i,a]=r?n.heading({line:r.line,s:r.s,dir:1}):[1,0];return{x:e,y:t,heading:Math.atan2(a,i)}}let[o,s]=n.heading({line:a.line,s:a.s,dir:1}),c=Math.atan2(s,o),l=(e-a.x)*-s+(t-a.y)*o,u=Math.abs(l)>1?Math.sign(l):r?1:-1,d=(e,t,i)=>{let o=n.nearest(e,t,40,`drive`);if(!o)return null;let s=n.lines[o.line].w/2+i;if(o.d>=s-1e-6)return null;let c,l;if(o.d>.5)c=(e-o.x)/o.d,l=(t-o.y)/o.d;else{let[e,t]=n.heading({line:o.line,s:o.s,dir:1}),i=o.line===a.line?u:r?1:-1;c=-t*i,l=e*i}return[o.x+c*s-e,o.y+l*s-t]},f=e,p=t,m=Math.max(Math.abs(l)*(Math.sign(l)===u?1:-1),n.lines[a.line].w/2+i);f=a.x-s*m*u+o*((e-a.x)*o+(t-a.y)*s),p=a.y+o*m*u+s*((e-a.x)*o+(t-a.y)*s);let h=Ng/2*.9;for(let e=0;e<6;e++){let e=!1;for(let t of[0,-3.15,h]){let n=d(f+o*t,p+s*t,t===0?i:2.1);n&&(f+=n[0],p+=n[1],e=!0)}if(!e)break}return{x:f,y:p,heading:c}}var qg=new w(0,1,0),Jg=new Se().setFromAxisAngle(new w(1,0,0),-Math.PI/2);function Yg(e,t){let n=new L,r=e.length;if(!r)return n;Gg??=new Le({map:Vg()});let i=Wg.get(t);if(!i){let e=Ti(new Pe(zg(t)));e.colorSpace=me,Wg.set(t,i=new Le({map:e,transparent:!0,side:2}))}let a=(e,t,r,i)=>{let a=new R(e,t,r);return a.castShadow=i,a.frustumCulled=!1,n.add(a),a},o=a(new Ie(1,1),Gg,r,!1),s=a(new Ge(1,1,1),Hg,r*3,!0),c=a(new Ge(1,1,1),Ug,r,!0),l=a(new Ce(1,28),i,r,!1),u=new _e,d=new Se,f=new Se,p=new w,m=new w;return e.forEach((e,t)=>{let n=e.heading-Math.PI/2;f.setFromAxisAngle(qg,n);let r=(t,n,r)=>p.set(t,0,r).applyQuaternion(f).add(new w(e.x,e.ground+n,-e.y));o.setMatrixAt(t,u.compose(r(0,.12,0),d.copy(f).multiply(Jg),m.set(Mg,Ng,1))),s.setMatrixAt(t*3,u.compose(r(-3.4/2-.15,Pg/2,0),f,m.set(.3,Pg,Ng))),s.setMatrixAt(t*3+1,u.compose(r(1.8499999999999999,Pg/2,0),f,m.set(.3,Pg,Ng))),s.setMatrixAt(t*3+2,u.compose(r(0,Pg/2,3.65),f,m.set(4,Pg,.3))),c.setMatrixAt(t,u.compose(r(2.9,Fg/2,-7/2-.6),f,m.set(.22,Fg,.22))),l.setMatrixAt(t,u.compose(r(2.9,3.4499999999999997,-7/2-.6),Jg,m.set(Ig,Ig,1)))}),n}var Xg=new Map;function Zg(e,t){let n=e+t,r=Xg.get(n);if(r)return r;let i=document.createElement(`canvas`);i.width=i.height=128;let a=i.getContext(`2d`),o=(e,t)=>{a.beginPath(),a.arc(64,64,e,0,Math.PI*2),a.fillStyle=t,a.fill()};if(o(62,`#16181c`),t===`H`)o(54,`#1f7a3a`),o(42,`#ffd400`),a.fillStyle=`#1f7a3a`,a.font=`900 64px system-ui, -apple-system, "Segoe UI", Arial, sans-serif`,a.textAlign=`center`,a.textBaseline=`middle`,a.fillText(`H`,64,68);else if(o(54,e===`bus`?`#2563b8`:`#b8323a`),a.fillStyle=`#ffffff`,e===`bus`){a.fillRect(30,44,68,36),a.fillStyle=`#2563b8`;for(let e=0;e<4;e++)a.fillRect(35+e*15,50,11,12);a.fillStyle=`#ffffff`;for(let e of[46,82])a.beginPath(),a.arc(e,84,8,0,Math.PI*2),a.fill()}else a.fillRect(42,46,44,44),a.fillStyle=`#b8323a`,a.fillRect(49,53,30,16),a.fillStyle=`#ffffff`,a.fillRect(62,30,4,16),a.fillRect(48,28,32,4);return Xg.set(n,i),i}function Qg(e,t,n,r,i,a){let[o,s]=n,[c,l]=r,u=(e-o)*-l+(t-s)*c,d=Math.abs(u)>1?u>0?1:-1:a?1:-1,f=Math.max(Math.abs(u),i/2),p=(e-o)*c+(t-s)*l;return{x:o+c*p-l*f*d,y:s+l*p+c*f*d,side:d}}var $g=new B({color:`#a9bcc6`,roughness:.5,metalness:.1}),e_=new B({color:`#4a4f57`,roughness:.8}),t_=new B({color:`#aab3bd`,roughness:.9}),n_=new B({color:`#3a3e45`,roughness:.7}),r_=new Map;function i_(e,t){let n=e+t,r=r_.get(n);if(!r){let i=Ti(new Pe(Zg(e,t)));i.colorSpace=me,r_.set(n,r=new Le({map:i,transparent:!0,side:2}))}return r}var a_=new w(0,1,0),o_=new Se().setFromAxisAngle(new w(1,0,0),-Math.PI/2);function s_(e,t){let n=new L,r=e.filter(e=>e.kind===`bus`),i=e.filter(e=>e.kind===`tram`),a=new _e,o=new Se,s=new w,c=new w,l=(e,t,n,r,i,l,u,d,f,p=!1)=>{let m=Math.cos(n.heading),h=Math.sin(n.heading),g=n.x+m*r-h*i*n.side,_=n.y+h*r+m*i*n.side;s.set(g,n.ground+l,-_),p?o.copy(o_):o.setFromAxisAngle(a_,n.heading),c.set(u,d,f),e.setMatrixAt(t,a.compose(s,o,c))},u=(e,t,r,i)=>{let a=new R(e,t,r);return a.castShadow=i,a.frustumCulled=!1,n.add(a),a};if(r.length){let e=u(new Ge(1,1,1),$g,r.length,!0),n=u(new Ge(1,1,1),e_,r.length,!0),i=u(new Ge(1,1,1),n_,r.length,!0),a=u(new Ce(1,24),i_(`bus`,t),r.length,!1);r.forEach((t,r)=>{l(e,r,t,0,1.3,2.5,4.2,.14,1.7),l(n,r,t,0,2.05,1.2,4.2,2.4,.12),l(i,r,t,3,.5,1.6,.18,3.2,.18),l(a,r,t,3,.5,3.25,1.05,1.05,1,!0)})}if(i.length){let e=u(new Ge(1,1,1),t_,i.length,!1),n=u(new Ge(1,1,1),n_,i.length,!0),r=u(new Ce(1,24),i_(`tram`,t),i.length,!1);i.forEach((t,i)=>{l(e,i,t,0,2.6,.14,13,.28,2.4),l(n,i,t,5.5,3.2,1.6,.18,3.2,.18),l(r,i,t,5.5,3.2,3.25,1.05,1.05,1,!0)})}return n}var c_=`3da-windows`;function l_(){try{let e=(new URLSearchParams(location.search).get(`try`)??``).split(`,`);return e.includes(`windows`)&&localStorage.setItem(c_,`1`),e.includes(`nowindows`)&&localStorage.setItem(c_,`0`),localStorage.getItem(c_)!==`0`}catch{return!0}}var u_=`3da-rooms`;function d_(){try{let e=(new URLSearchParams(location.search).get(`try`)??``).split(`,`);return e.includes(`rooms`)&&localStorage.setItem(u_,`1`),e.includes(`norooms`)&&localStorage.setItem(u_,`0`),localStorage.getItem(u_)!==`0`}catch{return!0}}var f_=1e5;function p_(e,t,n){let r=(Math.imul(e,2654435761)^Math.imul(t,2246822507)^Math.imul(n,3266489909))>>>0;return r=Math.imul(r^r>>>15,739982445)>>>0,r=Math.imul(r^r>>>12,695872825)>>>0,((r^r>>>15)>>>0)/4294967296}var m_=0,h_=1,g_=2,__=3,v_=4,y_=5,b_=[{box:[49.9,-10.7,59,1.8],glass:[.32,.66,.2,.84],bay:[2.8,.8],odds:[.6,.02,0,0]},{box:[36,-9.5,51.3,7.5],glass:[.3,.68,.14,.86],bay:[2.8,.9],odds:[.1,.4,.25,0]},{box:[36.5,7.5,46.5,18.5],glass:[.3,.68,.16,.86],bay:[3,.9],odds:[.05,.5,.15,0]},{box:[46.5,6,71,19],glass:[.26,.72,.3,.78],bay:[3,.9],odds:[.35,.08,0,0]},{box:[41,19,70,180],glass:[.2,.8,.3,.74],bay:[3,.1],odds:[.15,0,0,0]},{box:[24,-130,60,-60],glass:[.3,.68,.24,.82],bay:[3.2,1.1],odds:[.4,.12,0,0]},{box:[-56,-118,24,-34],glass:[.28,.7,.3,.78],bay:[3,1],odds:[.05,.1,.15,.2]},{box:[12,-17,36,60],glass:[.36,.6,.3,.76],bay:[3.6,1],odds:[0,.05,0,.1]},{box:[5,60,36,93],glass:[.28,.72,.3,.78],bay:[3,1],odds:[0,.05,.05,.2]},{box:[18,100,46,146],glass:[.16,.84,.34,.76],bay:[2.6,.5],odds:[0,0,.15,0]},{box:[-11,92,18,142],glass:[.18,.82,.3,.78],bay:[2.8,.7],odds:[0,.15,.05,.05]}],x_=1.5;function S_(e,t){let n=[],r=0;for(let i of b_){let[a,o,s,c]=i.box,l=Math.min(e-a,s-e,t-o,c-t),u=Math.max(0,Math.min(1,(l+x_)/(2*x_)));u>0&&(n.push({habit:i,share:u}),r+=u)}for(let e of n)e.share/=r;return n}function C_(e,t,n=0,r=0){let i=S_(n,r),a=$u({lat:n,lon:r}),o=e=>{let t=0;for(let n of i)if(t+=n.share,e<t)return n.habit;return null},s=(e,t)=>{let[n,r,i,a]=e.odds;return t<n?h_:t<n+r?g_:t<n+r+i?v_:t<n+r+i+a?y_:m_},c=e.getAttribute(`position`),l=e.getAttribute(`aFoot`),u=e.getAttribute(`aHag`),d=c.count,f=new Float32Array(d*4),p=new Float32Array(d*4),m=0;for(;m<d;){let e=l.getX(m),n=l.getY(m),r=m,i=1/0,h=1/0,g=-1/0,_=-1/0,v=0;for(;r<d&&l.getX(r)===e&&l.getY(r)===n;){let e=c.getX(r),t=c.getZ(r);i=Math.min(i,e),h=Math.min(h,t),g=Math.max(g,e),_=Math.max(_,t),v=Math.max(v,u.getX(r)),r++}let y=(g-i)*(_-h),b=a.toLngLat(e,-n),x=Math.round(b.lon*f_),S=Math.round(b.lat*f_),C=p_(x,S,1),w=p_(x,S,2),T=p_(x,S,3),E=o(p_(x,S,4)),D=t.some(e=>e.x>i-10&&e.x<g+10&&-e.y>h-10&&-e.y<_+10),O,k;if(D||v<2.4)O=[0,3.2,0,0],k=[0,0,m_,T];else if(v>26||y>2200)C<.45?(O=[3,3.4,-.01,1.01],k=[.38,.8,__,T]):(O=[2.2+w*.6,3.3,.14,.86],k=[.22,.82,m_,T]);else if(v>9)E?(O=[E.bay[0]+w*E.bay[1],3.2,E.glass[0],E.glass[1]],k=[E.glass[2],E.glass[3],s(E,C),T]):(O=[2.7+w*.9,3.2,.26,.7+C*.06],k=[.24,.82,C<.35?h_:C<.55?g_:m_,T]);else{let e=Math.max(2.6,Math.min(3.2,v));E?(O=[E.bay[0]+.5+w*E.bay[1],e,E.glass[0]+.03,E.glass[1]-.03],k=[Math.max(E.glass[2],.26),Math.min(E.glass[3],.8),s(E,C),T]):(O=[3.3+w*1.1,e,.3,.66],k=[.34,.76,C<.5?h_:C<.75?g_:m_,T])}for(let e=m;e<r;e++)f.set(O,e*4),p.set(k,e*4);m=r}e.setAttribute(`aWinA`,new V(f,4)),e.setAttribute(`aWinB`,new V(p,4))}var w_=`
  float near = clamp(1.0 - max(eu, ev) * 5.0, 0.0, 1.0);
  if (pane * near > 0.004) {
    vec3 nrm = normalize(vec3(vWinNrm.x, 0.0, vWinNrm.z));
    vec3 alongW = vec3(along.x, 0.0, along.y);
    float span = 1.0 + band * 2.0;
    // the ray from the eye, in rooms: across, up, and into the building
    vec3 ray = vWinWorld - cameraPosition;
    vec3 d = vec3(dot(ray, alongW) / (vWinA.x * span), ray.y / vWinA.y, max(-dot(ray, nrm), 0.001) / ${4.5.toFixed(1)});
    d.x = abs(d.x) < 1e-4 ? 1e-4 : d.x;
    d.y = abs(d.y) < 1e-4 ? 1e-4 : d.y;
    vec3 p = vec3(fract(u / span), fv, 0.0);
    vec3 t = (step(0.0, d) - p) / d;
    float tm = min(t.x, min(t.y, t.z));
    vec3 h = p + d * tm;
    // this room's own numbers
    vec2 cell = vec2(floor(u / span), floor(v));
    // whole numbers only (the wall's way and the building's number too), else the slight wobble of what is
    // passed down from the corners shows as speckle
    vec3 seed = vec3(cell, floor(vWinB.w * 97.0 + 0.5) + floor(nrm.x * 2.0 + 0.5) * 3.0 + floor(nrm.z * 2.0 + 0.5) * 7.0);
    vec3 q = fract(seed * vec3(0.1031, 0.1030, 0.0973));
    q += dot(q, q.yzx + 33.33);
    float r1 = fract((q.x + q.y) * q.z);
    float r2 = fract(r1 * 7.13 + 0.31);
    float r3 = fract(r1 * 13.7 + 0.57);
    float r4 = fract(r1 * 29.3 + 0.11);
    float lit = step(r1, 0.28);
    vec3 paint = r2 < 0.3 ? vec3(0.86, 0.82, 0.72) : r2 < 0.55 ? vec3(0.74, 0.8, 0.82) : r2 < 0.75 ? vec3(0.78, 0.82, 0.7) : vec3(0.9, 0.88, 0.86);
    vec3 flr = r3 < 0.5 ? vec3(0.45, 0.31, 0.2) : r3 < 0.8 ? vec3(0.42, 0.42, 0.44) : vec3(0.55, 0.42, 0.3);
    vec3 room;
    if (tm == t.z) {
      // the back wall, with a picture on some
      room = paint * 0.82;
      float pic = step(0.5, r4) * step(0.38, h.x) * step(h.x, 0.62) * step(0.5, h.y) * step(h.y, 0.7);
      room = mix(room, vec3(0.3, 0.36, 0.42) + r4 * 0.2, pic);
    } else if (tm == t.y) {
      // the floor or the ceiling
      room = d.y < 0.0 ? flr : vec3(0.92, 0.91, 0.88);
    } else {
      room = paint * 0.95;
    }
    // daylight from the window, fading inwards; a lit room more even and warmer
    room *= mix(vec3(mix(1.0, 0.38, h.z)), mix(1.05, 0.8, h.z) * vec3(1.0, 0.9, 0.72), lit);
    // a dark shape part way in, low down: a sofa, a desk
    float tf = 0.55 / d.z;
    vec3 f = p + d * tf;
    float thing = step(0.45, r3) * step(tf, tm) * step(f.y, 0.3) * step(0.15 + r2 * 0.2, f.x) * step(f.x, 0.55 + r2 * 0.3);
    room = mix(room, vec3(0.22, 0.2, 0.2) + r4 * vec3(0.18, 0.08, 0.04), thing);
    // curtains at the sides of the glass, or blinds half down
    float gw = vWinA.w - vWinA.z;
    float cur = step(0.62, r4) * step(band, 0.5) * (1.0 - step(vWinA.z + gw * 0.2, fu) * step(fu, vWinA.w - gw * 0.2));
    float gh = vWinB.y - vWinB.x;
    float blind = step(r4, 0.14) * step(vWinB.y - gh * (0.3 + r2 * 0.4), fv) * (0.85 + 0.15 * step(0.5, fract(fv * 40.0)));
    room = mix(room, r2 < 0.5 ? vec3(0.86, 0.84, 0.78) : vec3(0.55, 0.28, 0.24), cur * 0.9);
    room = mix(room, vec3(0.88, 0.87, 0.84), blind);
    // the glass: darker than the room, and the sky in it at a slant
    float slant = 1.0 - abs(dot(normalize(ray), nrm));
    vec3 seen = mix(room * 0.62, vec3(0.62, 0.72, 0.82), 0.1 + 0.32 * slant * slant);
    float amt = pane * near;
    diffuseColor.rgb = mix(diffuseColor.rgb, seen, amt * 0.95);
    winGlow = room * lit * 0.32 * amt * (1.0 - max(cur, blind) * 0.5);
  }
`;function T_(e){let t=e.onBeforeCompile,n=d_();e.customProgramCacheKey=()=>n?`bldg-ao-windows-rooms-2`:`bldg-ao-windows-4`,e.onBeforeCompile=(r,i)=>{t.call(e,r,i),r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>
attribute vec4 aWinA;
attribute vec4 aWinB;
attribute vec2 aFoot;
varying vec4 vWinA;
varying vec4 vWinB;
varying vec2 vWinRel;
varying vec3 vWinNrm;
varying vec3 vWinWorld;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
vWinA = aWinA;
vWinB = aWinB;
vWinRel = (modelMatrix * vec4(transformed.x - aFoot.x, 0.0, transformed.z - aFoot.y, 0.0)).xz;
vWinNrm = normalize(mat3(modelMatrix) * objectNormal);
vWinWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;`),r.fragmentShader=r.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec4 vWinA;
varying vec4 vWinB;
varying vec2 vWinRel;
varying vec3 vWinNrm;
varying vec3 vWinWorld;`).replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>
totalEmissiveRadiance += winGlow;`).replace(`#include <color_fragment>`,`#include <color_fragment>
vec3 winGlow = vec3(0.0);
if (abs(vWinNrm.y) < 0.5 && vWinA.x > 0.5) {
  // along the wall and up it, counted in bays and floors; along the wall from the building's middle,
  // half a bay on, so that a bay (and on the ground floor a door) sits in the middle of a front
  vec2 along = normalize(vec2(-vWinNrm.z, vWinNrm.x));
  float u = dot(vWinRel, along) / vWinA.x + 0.5;
  float v = vHag / vWinA.y;
  float fu = fract(u);
  float fv = fract(v);
  // soft edges, and the whole pattern fades from far up, so that it does not flicker
  float eu = fwidth(u) * 1.2 + 0.001;
  float ev = fwidth(v) * 1.2 + 0.001;
  float far = clamp(1.0 - max(eu, ev) * 2.2, 0.0, 1.0);
  float kind = vWinB.z;
  float band = step(2.5, kind) * step(kind, 3.5);
  float inU = smoothstep(vWinA.z - eu, vWinA.z + eu, fu) * (1.0 - smoothstep(vWinA.w - eu, vWinA.w + eu, fu));
  float inV = smoothstep(vWinB.x - ev, vWinB.x + ev, fv) * (1.0 - smoothstep(vWinB.y - ev, vWinB.y + ev, fv));
  float win = mix(inU, 1.0, band) * inV;
  // a door in every fourth bay of the ground floor; a banded front has a glass ground floor instead
  float doorBay = step(mod(floor(u), 4.0), 0.5) * step(v, 1.0) * (1.0 - band);
  float door = smoothstep(0.28 - eu, 0.28 + eu, fu) * (1.0 - smoothstep(0.7 - eu, 0.7 + eu, fu)) * (1.0 - smoothstep(0.72 - ev, 0.72 + ev, fv));
  // the glass: a little lighter or bluer from one building to the next
  vec3 glass = mix(vec3(0.11, 0.14, 0.19), vec3(0.2, 0.27, 0.34), vWinB.w);
  float pane = win * (1.0 - doorBay) * far;
  diffuseColor.rgb = mix(diffuseColor.rgb, glass, pane * 0.82);
${n?w_:``}
  // glazing bars: a pale cross through the middle of the glass
  float bars = step(0.5, kind) * step(kind, 1.5);
  float mu = (vWinA.z + vWinA.w) * 0.5;
  float mv = (vWinB.x + vWinB.y) * 0.5;
  float cross = max(1.0 - smoothstep(0.012, 0.012 + eu, abs(fu - mu)), 1.0 - smoothstep(0.014, 0.014 + ev, abs(fv - mv)));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.88, 0.86, 0.8), cross * win * bars * (1.0 - doorBay) * 0.85 * far);
  // shutters: a strip of colour at each side of the glass
  float shut = step(1.5, kind) * step(kind, 2.5);
  float side = (smoothstep(vWinA.z - 0.1 - eu, vWinA.z - 0.1 + eu, fu) * (1.0 - smoothstep(vWinA.z - eu, vWinA.z + eu, fu))
              + smoothstep(vWinA.w - eu, vWinA.w + eu, fu) * (1.0 - smoothstep(vWinA.w + 0.1 - eu, vWinA.w + 0.1 + eu, fu))) * inV;
  vec3 paint = vWinB.w < 0.34 ? vec3(0.2, 0.36, 0.27) : vWinB.w < 0.67 ? vec3(0.42, 0.25, 0.15) : vec3(0.2, 0.32, 0.47);
  diffuseColor.rgb = mix(diffuseColor.rgb, paint, side * shut * (1.0 - doorBay) * 0.9 * far);
  // a rail: a dark bar across the foot of the window, a little wider than the glass
  float rail = step(3.5, kind) * step(kind, 4.5);
  float railU = smoothstep(vWinA.z - 0.07 - eu, vWinA.z - 0.07 + eu, fu) * (1.0 - smoothstep(vWinA.w + 0.07 - eu, vWinA.w + 0.07 + eu, fu));
  float railV = smoothstep(vWinB.x - ev, vWinB.x + ev, fv) * (1.0 - smoothstep(vWinB.x + 0.09 - ev, vWinB.x + 0.09 + ev, fv));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.1, 0.11), railU * railV * rail * (1.0 - doorBay) * 0.85 * far);
  // a grille: thin upright bars over the glass
  float grille = step(4.5, kind) * step(kind, 5.5);
  float gu = fract((fu - vWinA.z) / max(vWinA.w - vWinA.z, 0.01) * 4.0);
  float gbar = 1.0 - smoothstep(0.1, 0.1 + eu * 6.0, abs(gu - 0.5));
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.62, 0.6), gbar * win * grille * (1.0 - doorBay) * 0.6 * far);
  // the door, darker wood or lighter by the building
  vec3 wood = mix(vec3(0.3, 0.17, 0.1), vec3(0.16, 0.2, 0.24), step(0.6, vWinB.w));
  diffuseColor.rgb = mix(diffuseColor.rgb, wood, door * doorBay * 0.9 * far);
}`)},e.needsUpdate=!0}function E_(){try{return!(new URLSearchParams(location.search).get(`try`)??``).split(`,`).includes(`notrees`)}catch{return!0}}var D_=10,O_=4,k_=.2,A_=.07,j_=.3,M_=9e3;function N_(e,t,n){let r=(Math.imul(e,2654435761)^Math.imul(t,2246822507)^Math.imul(n,3266489909))>>>0;return r=Math.imul(r^r>>>15,739982445)>>>0,r=Math.imul(r^r>>>12,695872825)>>>0,((r^r>>>15)>>>0)/4294967296}var P_=0,F_=1,I_=2,L_=3,R_=4;function z_(e,t,n){let r=document.createElement(`canvas`);r.width=n,r.height=n;let i=r.getContext(`2d`,{willReadFrequently:!0}),a=n/(t*2);i.setTransform(a,0,0,-a,t*a,t*a),i.imageSmoothingEnabled=!1;let o=(e,t)=>{i.fillStyle=t,i.beginPath();for(let t of e)for(let e of t.polys)for(let t of[e.outer,...e.holes])if(!(t.length<3)){i.moveTo(t[0][0],t[0][1]);for(let e=1;e<t.length;e++)i.lineTo(t[e][0],t[e][1]);i.closePath()}i.fill(`evenodd`)},s=new Set([`park`,`garden`,`cemetery`,`village_green`,`recreation_ground`,void 0,``]),c=new Set([`grass`,`meadow`,`heath`,`scrub`,`wetland`,`marsh`,`bog`,`fell`]);o(e.filter(e=>e.kind===`green`&&c.has(e.cls)),`rgb(${L_},0,0)`),o(e.filter(e=>e.kind===`green`&&s.has(e.cls)),`rgb(${I_},0,0)`),o(e.filter(e=>e.kind===`forest`),`rgb(${F_},0,0)`),o(e.filter(e=>e.kind===`plaza`||e.kind===`sand`||e.kind===`farmland`||e.kind===`water`||e.kind===`green`&&(e.cls===`pitch`||e.cls===`stadium`||e.cls===`playground`||e.cls===`lawn`)),`rgb(${R_},0,0)`);let l=i.getImageData(0,0,n,n).data,u=new Uint8Array(n*n);for(let e=0;e<u.length;e++)u[e]=l[e*4];return u}function B_(e){let{proj:t,half:n}=e,r=z_(e.areas,n,512),i=(e,t)=>{let i=Math.floor((e+n)/(2*n)*512),a=Math.floor((n-t)/(2*n)*512);return i<0||a<0||i>=512||a>=512?P_:r[a*512+i]},a=t.center,o=O_/111320,s=O_/(111320*Math.cos((Math.floor(a.lat)+.5)*Math.PI/180)),c=t.toLngLat(-n,-n),l=t.toLngLat(n,n),u=Math.floor(c.lon/s),d=Math.ceil(l.lon/s),f=Math.floor(c.lat/o),p=Math.ceil(l.lat/o),m=[];for(let r=f;r<=p;r++)for(let a=u;a<=d;a++){let c=N_(a,r,1);if(c>=k_)continue;let l=(a+.15+.7*N_(a,r,2))*s,u=(r+.15+.7*N_(a,r,3))*o,[d,f]=t.toLocal(l,u);if(Math.abs(d)>n-2||Math.abs(f)>n-2)continue;let p=i(d,f);if(p===R_)continue;let h=0;p===F_?h=k_:e.cover&&e.cover.at(l,u)===D_?h=p===L_?j_/2:j_:p===I_&&(h=A_),c>=h||m.push({x:d,y:f,r1:N_(a,r,4),r2:N_(a,r,5),fir:p===F_&&N_(a,r,6)<.3,shade:0})}let h=m.filter(t=>{let n=V_(t)-.8;if(e.blocked(t.x,t.y)||e.onRoad(t.x,t.y))return!1;for(let r=0;r<4;r++){let i=r*Math.PI/2+t.r1;if(e.onRoad(t.x+Math.cos(i)*n,t.y+Math.sin(i)*n)||e.blocked(t.x+Math.cos(i)*n*.7,t.y+Math.sin(i)*n*.7))return!1}return!0}),g=M_/h.length,_=h.length<=M_?h:h.filter(e=>e.r2<g);for(let t of _){let n=W_(t),r=0;for(;r<n;){let i=Math.min(n,r+1)/Math.SQRT2;if(e.blocked(t.x+i,t.y-i)||e.onRoad(t.x+i,t.y-i))break;r=Math.min(n,r+1)}t.shade=r}return _}var V_=e=>e.fir?2+1.3*e.r1:2.6+2*e.r1,H_=.6,U_=.5;function W_(e){let t=V_(e)*(e.fir?.8:1);return(e.fir?G_(e)*.4:G_(e)-V_(e)*H_)*iv*Math.SQRT2+t}var G_=e=>e.fir?8+5*e.r2:5.5+3.5*e.r2,K_=[`#5f8f4a`,`#6b9a50`,`#55844a`,`#7aa45a`,`#4f7d43`,`#668f3f`].map(e=>new z(e)),q_=[`#3f6b45`,`#46744a`,`#365f3e`].map(e=>new z(e)),J_=125;function Y_(e,t){if(!e.length)return null;let n=new L;n.name=`trees`;let r=new Map;for(let t of e){let e=`${Math.floor(t.x/J_)},${Math.floor(t.y/J_)}`,n=r.get(e);n?n.push(t):r.set(e,[t])}for(let e of r.values())av(n,e,t);return n}var X_=new B({roughness:.9,metalness:0,flatShading:!0}),Z_=new B({roughness:.9,metalness:0,flatShading:!0});im(X_,!0,.3,.9,[.55,.62]),im(Z_,!0,0,.35,[.5,.56]);var Q_=new Oe(1,0),$_=new $e(1,1,7).translate(0,.5,0),ev=new Ce(1,10).rotateX(-Math.PI/2),tv=new a(.7,1,1,5,1,!0).translate(0,.5,0),nv=new B({color:`#6b5440`,roughness:1,metalness:0}),rv=new Le({color:`#000`,transparent:!0,opacity:.2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),iv=.55/.78;for(let e of[Q_,$_,ev,tv])e.dispose=()=>{};function av(e,t,n){let r=t.filter(e=>!e.fir),i=t.filter(e=>e.fir),a=new _e,o=new Se,s=new w(0,1,0),c=new z;if(r.length){let t=new R(Q_,X_,r.length);r.forEach((e,r)=>{let i=n(e.x,e.y),l=V_(e),u=G_(e);o.setFromAxisAngle(s,e.r2*Math.PI*2),a.compose(new w(e.x,i+u-l*H_,-e.y),o,new w(l,l*H_,l)),t.setMatrixAt(r,a),c.copy(K_[Math.floor(e.r1*977)%K_.length]).offsetHSL(0,0,(e.r2-.5)*.06),t.setColorAt(r,c)}),e.add(t)}if(i.length){let t=new R($_,Z_,i.length);i.forEach((e,r)=>{let i=n(e.x,e.y),l=V_(e),u=G_(e);o.setFromAxisAngle(s,e.r2*Math.PI*2),a.compose(new w(e.x,i+u*.15,-e.y),o,new w(l,u*.62,l)),t.setMatrixAt(r,a),c.copy(q_[Math.floor(e.r1*977)%q_.length]),t.setColorAt(r,c)}),e.add(t)}let l=new R(tv,nv,t.length);t.forEach((e,t)=>{let r=n(e.x,e.y),i=e.fir?G_(e)*.3:G_(e)-V_(e)*H_,s=e.fir?.3:.28+.12*e.r1;a.compose(new w(e.x,r-.2,-e.y),o.identity(),new w(s,i+.2,s)),l.setMatrixAt(t,a)}),e.add(l);let u=new R(ev,rv,t.length),d=new Se().setFromAxisAngle(s,-Math.PI/4);t.forEach((e,t)=>{let r=V_(e)*(e.fir?.8:1),i=(e.shade+.6)/2,o=i-.6,s=e.x+o/Math.SQRT2,c=e.y-o/Math.SQRT2;a.compose(new w(s,n(s,c)+.12,-c),d,new w(i,1,Math.min(r,i))),u.setMatrixAt(t,a)}),u.renderOrder=1,e.add(u);for(let t of e.children)t.computeBoundingSphere(),t.instanceColor&&(t.instanceColor.needsUpdate=!0)}var ov=new Set([`motorway`,`primary`,`secondary`,`tertiary`,`minor`,`service`,`path`]),sv=3.6,cv=2.6,lv=.5,uv=2.6,dv=1.5,fv=32,pv=14,mv=12;function hv(e){let t=(e,t)=>(e+4096)*8192+(t+4096),n=new Map,r=new Float64Array(e.length*4);return e.forEach((e,i)=>{let[a,o,s,c]=qi(e.poly.outer);r.set([a,o,s,c],i*4);for(let e=Math.floor(o/fv);e<=Math.floor(c/fv);e++)for(let r=Math.floor(a/fv);r<=Math.floor(s/fv);r++){let a=t(r,e),o=n.get(a);o?o.push(i):n.set(a,[i])}}),(e,i,a,o)=>{let s=[];for(let c=Math.floor(i/fv);c<=Math.floor(o/fv);c++)for(let l=Math.floor(e/fv);l<=Math.floor(a/fv);l++)for(let u of n.get(t(l,c))??[])a>=r[u*4]&&e<=r[u*4+2]&&o>=r[u*4+1]&&i<=r[u*4+3]&&!s.includes(u)&&s.push(u);return s}}var gv=(e,t)=>Ji(e,t.outer)&&!t.holes.some(t=>Ji(e,t));function _v(e,t){let n=1/0;for(let r of[t.outer,...t.holes])for(let t=0;t<r.length;t++){let i=r[t],a=r[(t+1)%r.length],o=a[0]-i[0],s=a[1]-i[1],c=o*o+s*s,l=c>0?Math.max(0,Math.min(1,((e[0]-i[0])*o+(e[1]-i[1])*s)/c)):0;n=Math.min(n,Math.hypot(e[0]-i[0]-l*o,e[1]-i[1]-l*s))}return n}var vv=16;function*yv(e){let t=0;for(let n=0;n<e.length-1;n++){let[r,i]=e[n],[a,o]=e[n+1],s=Math.hypot(a-r,o-i),c=Math.max(1,Math.ceil(s/vv));for(let l=0;l<c;l++){let u=l/c,d=(l+1)/c,f=n===e.length-2&&l===c-1,p=r+(a-r)*u,m=i+(o-i)*u,h=r+(a-r)*d,g=i+(o-i)*d,_=s/c,v=Math.max(1,Math.ceil(_/lv));yield{x0:Math.min(p,h),y0:Math.min(m,g),x1:Math.max(p,h),y1:Math.max(m,g),get pts(){let e=[];for(let n=0;n<v+ +!!f;n++)e.push({p:[p+(h-p)*n/v,m+(g-m)*n/v],s:t+s*u+_*n/v});return e}}}t+=s}}function bv(e){let t=[];for(let n of yv(e))t.push(...n.pts);return t}function xv(e,t,n){let r=new Map,i=new Map,a=e=>{for(let[t,n]of i){if(e?.has(t))continue;i.delete(t);let a=r.get(t);a?a.push(n):r.set(t,[n])}};for(let r of yv(e)){let e=n(r.x0,r.y0,r.x1,r.y1);if(!e.length)a(null);else for(let{p:n,s:o}of r.pts){let r=new Set;for(let a of e){if(!gv(n,t[a].poly))continue;r.add(a);let e=_v(n,t[a].poly),s=i.get(a);s?(s.s1=o,s.depth=Math.max(s.depth,e)):i.set(a,{s0:o,s1:o,depth:e})}a(r)}}return a(null),r}function Sv(e){return e.depth>=Math.min(1.2,.3*(e.s1-e.s0)+.2)}function Cv(e,t){let n=e[e.length-1];for(let r=e.length-2;r>=0;r--){let i=e[r],a=Math.hypot(n[0]-i[0],n[1]-i[1]);if(a>=1||r===0&&a>.001)return[n[0]+(n[0]-i[0])/a*t,n[1]+(n[1]-i[1])/a*t]}return null}function wv(e,t,n,r=!1){let i=[],a=0;for(let t=0;t<e.length-1;t++)a+=Math.hypot(e[t+1][0]-e[t][0],e[t+1][1]-e[t][1]);let o=0,s=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n];for(let r=0;r<e.length-1;r++){let a=e[r],c=e[r+1],l=Math.hypot(c[0]-a[0],c[1]-a[1]),u=o+l;if(u>=t&&o<=n&&l>0&&(i.length||i.push(t>o?s(a,c,(t-o)/l):a),i.push(n<u?s(a,c,(n-o)/l):c)),o=u,o>n)break}if(r&&i.length>=2){let r=t<0?Cv([...e].reverse(),-t):null,o=n>a?Cv(e,n-a):null;r&&i.unshift(r),o&&i.push(o)}return i}function Tv(e,t){let n=t/2,r=[];for(let t=0;t<e.length-1;t++){let[i,a]=e[t],[o,s]=e[t+1],c=Math.hypot(o-i,s-a);if(c<.001)continue;let l=-(s-a)/c*n,u=(o-i)/c*n,d=[[i+l,a+u],[i-l,a-u],[o-l,s-u],[o+l,s+u]];if(r.push([$i(d)]),t>0){let e=[];for(let t=0;t<8;t++)e.push([i+Math.cos(t*Math.PI/4)*n,a+Math.sin(t*Math.PI/4)*n]);r.push([$i(e)])}}return r}function Ev(e){return Math.max(e.widthM,e.kind===`path`?cv:sv)}function Dv(e,t){if(!e.some(e=>e.passage))return e;let n=hv(t);return e.filter(e=>{if(!e.passage)return!0;let r=bv(e.pts);if(r.length<2)return!1;let i=0;for(let{p:e}of r)n(e[0],e[1],e[0],e[1]).some(n=>gv(e,t[n].poly))&&i++;return i>=r.length*.5})}var Ov=1;function kv(e,t,n=1/0,r=[]){let i=e.map((e,t)=>t),a=e=>i[e]===e?e:i[e]=a(i[e]),o=e=>[e.pts[0],e.pts[e.pts.length-1]],s=(e,t)=>`${Math.floor(e/Ov)},${Math.floor(t/Ov)}`,c=new Map;e.forEach((e,t)=>o(e).forEach((e,n)=>{let r=s(e[0],e[1]),i=c.get(r);i?i.push([t,n]):c.set(r,[[t,n]])}));let l=e.map(()=>[!1,!1]);e.forEach((t,n)=>o(t).forEach((t,r)=>{for(let u=-1;u<=1;u++)for(let d=-1;d<=1;d++)for(let[f,p]of c.get(s(t[0]+d*Ov,t[1]+u*Ov))??[]){if(f===n&&p===r)continue;let s=o(e[f])[p];Math.hypot(s[0]-t[0],s[1]-t[1])>Ov||(l[n][r]=!0,i[a(n)]=a(f))}}));let u=e.map(e=>qi(e.pts)),d=r.map(e=>qi(e.pts)),f=(e,t,n)=>e[0]>=t[0]-Ov&&e[0]<=t[2]+Ov&&e[1]>=t[1]-Ov&&e[1]<=t[3]+Ov&&Nv(e,n)<=Ov;e.forEach((t,s)=>o(t).forEach((t,o)=>{(Math.abs(t[0])>n-2||Math.abs(t[1])>n-2)&&(l[s][o]=!0);for(let n=0;n<e.length&&!l[s][o];n++)n!==s&&f(t,u[n],e[n].pts)&&(l[s][o]=!0,i[a(s)]=a(n));for(let e=0;e<r.length&&!l[s][o];e++)f(t,d[e],r[e].pts)&&(l[s][o]=!0)}));let p=new Map;return e.forEach((e,n)=>o(e).forEach((e,r)=>{if(l[n][r])return;let i=a(n),o=p.get(i)??[];o.push({p:e,h:t(e[0],e[1])}),p.set(i,o)})),e.map((e,t)=>{let n=bv(e.pts),r=p.get(a(t))??[];return{pts:e.pts,along:n,len:n.length?n[n.length-1].s:0,deckAt:e=>{let t=0,n=0;for(let i of r){let r=Math.max(Math.hypot(i.p[0]-e[0],i.p[1]-e[1]),.5);t+=1/r,n+=i.h/r}return t?n/t:-1/0},ends:[!l[t][0],!l[t][1]],whole:a(t)}})}function Av(e,t,n,r){let i=-1/0;for(let{p:a,s:o}of e.along)o>=t&&o<=n&&(i=Math.max(i,e.deckAt(a)-r(a[0],a[1])));return i}function jv(e,t,n,r){return Av(e,t,n,r)>=3}function Mv(e,t,n){return t.s0<lv&&e.ends[0]||t.s1>e.len-lv&&e.ends[1]?jv(e,t.s0,t.s1,n):!0}function Nv(e,t){let n=1/0;for(let r=0;r<t.length-1;r++){let[i,a]=t[r],[o,s]=t[r+1],c=o-i,l=s-a,u=Math.max(0,Math.min(1,((e[0]-i)*c+(e[1]-a)*l)/(c*c+l*l||1)));n=Math.min(n,Math.hypot(i+u*c-e[0],a+u*l-e[1]))}return n}function Pv(e,t){let[n,r,i,a]=qi(e.pts),o=t.filter(({box:e})=>i>=e[0]&&n<=e[2]&&a>=e[1]&&r<=e[3]);if(!o.length)return!1;let s=0;for(let{p:t}of e.along)o.some(({deck:e,box:n})=>t[0]>=n[0]&&t[0]<=n[2]&&t[1]>=n[1]&&t[1]<=n[3]&&Nv(t,e.pts)<=pv)&&s++;return s>=e.along.length*.8}function*Fv(e,t,n,r=1/0){let i=hv(e),a=new Map,o=(t,r,o)=>{let s=Ev(t),c=new Set;for(let[l,u]of xv(t.pts,e,i)){let i=e[l];if(!(i.minHeight>uv||o&&!o.has(l)))for(let e of u){if(!Sv(e)||r&&!Mv(r,e,n))continue;let o=!!r&&i.height<=Math.max(0,Av(r,e.s0,e.s1,n))+mv,u=wv(t.pts,e.s0-lv-1,e.s1+lv+1,o);if(u.length<2)continue;let d=a.get(l)??{roofed:[],open:[],under:[]};o?d.open.push(...Tv(u,s+4)):(r?d.under:d.roofed).push(...Tv(u,s)),a.set(l,d),c.add(l)}}return c};for(let e of t)ov.has(e.kind)&&!e.bridge&&e.pts.length>=2&&o(e,null);if(!n)return a;yield;let s=t.filter(e=>ov.has(e.kind)&&e.kind!==`path`&&e.bridge&&e.pts.length>=2),c=[],l=new Set,u=kv(s,n,r),d=new Set(u.filter(e=>jv(e,0,e.len,n)).map(e=>e.whole));if(u.forEach((e,t)=>{if(!d.has(e.whole))return;let[n,r,i,a]=qi(e.pts);c.push({deck:e,box:[n-pv,r-pv,i+pv,a+pv]});for(let n of o(s[t],e))l.add(n)}),yield,c.length){let e=t.filter(e=>e.kind===`path`&&e.bridge&&e.pts.length>=2);kv(e,n,r,s).forEach((t,n)=>{if(!Pv(t,c))return;let r=e=>{let n=null,r=1/0;for(let{deck:t,box:i}of c){if(e[0]<i[0]||e[0]>i[2]||e[1]<i[1]||e[1]>i[3])continue;let a=Nv(e,t.pts);a<r&&([n,r]=[t,a])}if(!n)for(let{deck:t}of c){let i=Nv(e,t.pts);i<r&&([n,r]=[t,i])}return n?n.deckAt(e):t.deckAt(e)};o(e[n],{...t,deckAt:r},l)})}return a}var Iv=e=>Bi.default.union(e[0],...e.slice(1));function Lv(e,t){let n=Rv(e,{roofed:[...t.roofed,...t.under],open:t.open});return n||!t.open.length&&!t.under.length||!t.roofed.length?n:Rv(e,{roofed:t.roofed,open:[]})}function Rv(e,t){let n,r;try{let i=ea(e.poly);n=ta(Bi.default.difference(i,Iv([...t.roofed,...t.open])),.5);let a=t.roofed.length?Bi.default.intersection(i,Iv(t.roofed)):[];a.length&&t.open.length&&(a=Bi.default.difference(a,Iv(t.open))),r=ta(a,.5)}catch{return null}let i=n.map(t=>({...e,poly:t})),a=Math.max(e.minHeight,4);if(e.height-a>=dv)for(let t of r)i.push({...e,poly:t,minHeight:a});return i}async function zv(e,t,n,r,i=1/0){let a=Fv(e,t,r,i),o=a.next();for(;!o.done;)await n(),o=a.next();let s=o.value;await n();let c=new Map,l=performance.now();for(let[t,r]of s){let i=Lv(e[t],r);i&&c.set(t,i),performance.now()-l>8&&(await n(),l=performance.now())}let u=[];return e.forEach((e,t)=>u.push(...c.get(t)??[e])),{shapes:u,opened:new Set(c.keys())}}var Bv=class{roofs;near;constructor(e){this.roofs=e,this.near=hv(e)}over(e,t){return this.roofs.length?this.near(e,t,e,t).some(n=>gv([e,t],this.roofs[n].poly)):!1}overNear(e,t,n){return this.roofs.length?[[0,0],[n,0],[-n,0],[0,n],[0,-n]].some(([n,r])=>this.over(e+n,t+r)):!1}},Vv={pharmacy:`pharmacy`,chemist:`pharmacy`,bakery:`bakery`,pastry:`bakery`,cafe:`cafe`,ice_cream:`cafe`,restaurant:`restaurant`,fast_food:`restaurant`,bar:`bar`,pub:`bar`,biergarten:`bar`,supermarket:`supermarket`,convenience:`supermarket`,greengrocer:`supermarket`,florist:`florist`,garden_centre:`florist`,hardware:`hardware`,doityourself:`hardware`,school:`school`,kindergarten:`school`,hospital:`clinic`,clinic:`clinic`,doctors:`clinic`,dentist:`dentist`,butcher:`butcher`,books:`books`,hairdresser:`hairdresser`,post_office:`post`,bicycle:`bikes`};function Hv(e,t,n){return ou(e,t,n,Vv)}function Uv(e,t,n){let r=null,i=45;for(let a of e){let e=Math.hypot(a.x-t,a.y-n);e<i&&(i=e,r=a)}return r}function Wv(e){let t=H.places[e.kind],n=Math.abs(Math.round(e.x)*73856093^Math.round(e.y)*19349663),r=t.cargo[n%t.cargo.length];return{what:r,line:H.cargoLine(r,t.to)}}var Gv=[`tree`,`gifts`,`sled`],Kv={tree:[`florist`,`hardware`],gifts:[`books`,`supermarket`],sled:[`post`,`bikes`,`hardware`]};function qv(e,t=[]){return t.includes(`nochristmas`)?!1:t.includes(`christmas`)?!0:e.getMonth()===11&&e.getDate()<=26}function Jv(e){return e.map(({gift:e,...t})=>t)}function Yv(e,t=[]){return t.includes(`christmas`)?!0:e.getMonth()===11||e.getMonth()===0&&e.getDate()<=6}function Xv(e){return`${e.getMonth()===0&&e.getDate()<=6?e.getFullYear():e.getFullYear()+1}-01-06`}var Zv=2400,Qv=60,$v=80;function ey(e,t,n,r,i=Math.random,a=Gv){let{roads:o}=e,s=o.field(t[0],t[1]);if(!s)return null;let c=e.half-10,l=([e,t])=>Math.abs(e)<c&&Math.abs(t)<c,u=([e,n])=>Math.atan2(n-t[1],e-t[0])*180/Math.PI,d=(e,t)=>{let n=Math.abs(e-t)%360;return n>180?360-n:n},f=(t,n,r)=>{let i=o.nearest(t,n,r,`traffic`),a=i?ru(o,e.free,i.line,i.s):null;if(!i||a===null)return null;let c=o.point(i.line,a);if(!l(c))return null;let u=o.route(s,c[0],c[1]);return u&&u.metres>=150&&u.metres<=2400?c:null},p=[],m=a.includes(`tree`)?[]:[n];for(let s of a){let a=Gv.indexOf(s),[c,h]=r[Math.min(a,r.length-1)],g=[...m,...p.map(e=>e.at)],_=e=>g.every(t=>Math.hypot(t[0]-e[0],t[1]-e[1])>=$v)&&Math.hypot(e[0]-t[0],e[1]-t[1])>=$v,v=g.map(u),y=e=>v.every(t=>d(t,u(e))>=Qv),b=(e,r)=>a===0?Math.hypot(e[0]-n[0],e[1]-n[1]):(y(e)?0:1e6)+r*1e4+Math.abs(Math.hypot(e[0]-t[0],e[1]-t[1])-(c+h)/2),x=Kv[s],S=e.places.filter(e=>x.includes(e.kind)).map(e=>({p:e,d:Math.hypot(e.x-t[0],e.y-t[1])})).filter(e=>e.d>=c*.8&&e.d<=h*1.2&&l([e.p.x,e.p.y])).filter(e=>a>0||Math.hypot(e.p.x-n[0],e.p.y-n[1])<=520).sort((e,t)=>b([e.p.x,e.p.y],x.indexOf(e.p.kind))-b([t.p.x,t.p.y],x.indexOf(t.p.kind))).slice(0,24),C=null;for(let{p:e}of S){let t=f(e.x,e.y,40);if(t&&_(t)){C={gift:s,at:t,from:e.kind};break}}if(!C){let e=null;for(let n=0;n<14;n++){let n=o.randomPlace(`traffic`,t[0],t[1],c,h,i);if(!n)continue;let[r,a]=o.point(n.line,n.s),s=f(r,a,4);if(!s||!_(s))continue;let l=b(s,0);(!e||l<e.r)&&(e={at:s,r:l})}e&&(C={gift:s,at:e.at,from:null})}if(!C)return null;p.push(C)}return p}var ty=1100;function ny(e,t,n,r=Math.random,i=8,a=[250,550]){let o=n-60,s=(a[0]+a[1])/2,c=e.filter(e=>Math.abs(e.x)<o&&Math.abs(e.y)<o).map(e=>({l:e,d:Math.hypot(e.x-t[0],e.y-t[1])})).filter(e=>e.d>=a[0]&&e.d<=a[1]).sort((e,t)=>+!e.l.street-!t.l.street||Math.abs(e.d-s)-Math.abs(t.d-s)),l=c.filter(e=>e.l.kind===`house`),u=(l.length?l:c).slice(0,i).map(e=>e.l),d=u.slice(0,4);for(let e=d.length-1;e>0;e--){let t=Math.floor(r()*(e+1));[d[e],d[t]]=[d[t],d[e]]}return[...d,...u.slice(4)]}var ry=2.2;function iy(e,t,n,r){let i=Math.hypot(t[0]-e[0],t[1]-e[1]),[a,o]=i>.01?[(t[0]-e[0])/i,(t[1]-e[1])/i]:[0,0];for(let s=1.5;s<=40;s+=1.5){let c=null,l=1/0,u=s<=15?16:Math.ceil(Math.PI*s);for(let d=0;d<u;d++){let f=d/u*Math.PI*2,p=[e[0]+Math.cos(f)*s,e[1]+Math.sin(f)*s];if(i>.01&&(p[0]-e[0])*a+(p[1]-e[1])*o>i||!n(p[0],p[1])||!r(p[0],p[1]))continue;let m=Math.hypot(p[0]-t[0],p[1]-t[1]);m<l&&(l=m,c=p)}if(c)return c}return ay(e,t)}function ay(e,t){let n=t[0]-e[0],r=t[1]-e[1],i=Math.hypot(n,r);if(i<.01)return e;let a=Math.min(ry,i/2)/i;return[e[0]+n*a,e[1]+r*a]}var oy=`3da-xmas`,sy=15;function cy(e){try{let t=e?JSON.parse(e):null;return{trees:(Array.isArray(t?.trees)?t.trees.filter(e=>!!e&&typeof e==`object`&&Number.isFinite(e.lat)&&Number.isFinite(e.lon)&&typeof e.until==`string`&&/^\d{4}-\d{2}-\d{2}$/.test(e.until)):[]).slice(-12).map(e=>({lat:e.lat,lon:e.lon,until:e.until}))}}catch{return{trees:[]}}}function ly(){try{return cy(localStorage.getItem(oy))}catch{return{trees:[]}}}function uy(e){try{localStorage.setItem(oy,JSON.stringify(e))}catch{}}function dy(e,t){let n=Math.cos(e.lat*Math.PI/180);return Math.hypot((e.lat-t.lat)*111320,(e.lon-t.lon)*111320*n)}function fy(e,t){let n=e.trees.filter(e=>dy(e,t)>sy);return n.push({lat:t.lat,lon:t.lon,until:t.until}),{trees:n.slice(-12)}}function py(e,t){return e.trees.filter(e=>t<=e.until)}var my=[[7,.75],[7,.25],[7,1.5],[9,.5],[11,.75],[11,.25],[11,1.5],[11,.5],[9,.5],[11,.5],[12,1],[6,1],[9,1],[7,1]],hy={notes:[[2,1],...my,[2,1],...my,[14,1],[14,.5],[11,.5],[16,1.5],[14,.5],[14,.5],[12,.5],[12,1.5],[12,.5],[12,.5],[9,.5],[14,1.5],[12,.5],[12,.5],[11,.5],[11,1],[2,1],...my.slice(0,-1),[7,2]],chords:[[7,1],[2,7],[7,11],[7,13],[2,19],[7,23],[7,25],[0,26],[2,28],[7,34],[7,37],[2,43],[7,47]],beats:49},gy={notes:[[11,1],[11,1],[11,2],[11,1],[11,1],[11,2],[11,1],[14,1],[7,1.5],[9,.5],[11,4],[12,1],[12,1],[12,1.5],[12,.5],[12,1],[11,1],[11,1],[11,.5],[11,.5],[11,1],[9,1],[9,1],[11,1],[9,2],[14,2],[11,1],[11,1],[11,2],[11,1],[11,1],[11,2],[11,1],[14,1],[7,1.5],[9,.5],[11,4],[12,1],[12,1],[12,1],[12,1],[12,1],[11,1],[11,1],[11,.5],[11,.5],[14,1],[14,1],[12,1],[9,1],[7,4]],chords:[[7,0],[0,16],[7,20],[9,24],[2,28],[7,32],[0,48],[7,52],[2,56],[7,60]],beats:64,meter:4},_y={hidden:!1};function vy(){try{return(new URLSearchParams(location.search).get(`try`)??``).split(`,`)}catch{return[]}}function yy(e,t=new Date,n=vy()){return n.includes(`nosnow`)?!1:n.includes(`snow`)?!0:e>=-90&&qv(t,n)}function by(e){return!_y.hidden&&yy(e)}var xy=2600,Sy=1500,Cy=.2,wy=.85,Ty=.12,Ey=40,Dy=[.9,-.25],Oy=`
uniform vec2 uDrift;
uniform float uTime;
uniform float uAspect;
uniform float uYaw;
uniform float uSize;
uniform float uPx;
uniform float uBox;
uniform float uFade;
uniform float uRatio;
attribute float aOwn;
varying float vAlpha;

void main() {
  // how far down it is, from near the camera (NEAR) to the ground (1), falling, and again from the top
  float t = fract(position.z + uTime / ${Ey.toFixed(1)} * (0.8 + 0.4 * aOwn));
  float f = mix(${Ty.toFixed(2)}, 1.0, t);
  // where it is over the ground, in the screen's half-height at the ground: it stays there as the camera moves
  // (uDrift) and is carried by the wind, swaying a little; within a square box about the middle of the picture,
  // big enough for the picture to turn in it
  vec2 g = (position.xy * 2.0 - 1.0) * uBox + uDrift + 0.012 * vec2(sin(uTime * 0.9 + aOwn * 41.0), cos(uTime * 0.7 + aOwn * 27.0));
  g = mod(g + uBox, 2.0 * uBox) - uBox;
  // on the screen: turned with the picture (up the screen is uYaw), and nearer the edge the nearer it is
  vec2 up = vec2(cos(uYaw), sin(uYaw));
  vec2 right = vec2(sin(uYaw), -cos(uYaw));
  vec2 s = vec2(dot(g, right), dot(g, up)) / f;
  gl_Position = vec4(s.x / uAspect, s.y, 0.0, 1.0);
  // from 1.6 to 18 of the page's pixels, as on a screen of one pixel to each (the test browser's): in the drawing's
  // own pixels a screen of two to each showed the near flakes half as big, and the picture's pixels change in play
  gl_PointSize = clamp(uSize / f * uPx, 1.6 * uRatio, 18.0 * uRatio);
  // in as it comes down from near the camera, out as it lands; the near ones see-through, as they are blurred
  vAlpha = uFade * smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.88, 1.0, t)) * mix(0.5, 0.95, f);
}`,ky=`
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = vAlpha * (1.0 - smoothstep(0.18, 0.5, d));
  if (a < 0.01) discard;
  gl_FragColor = vec4(0.97, 0.98, 1.0, a);
}`,Ay=class{points;mat;last=null;drift=[0,0];time=0;constructor(e){let t=e?Sy:xy,n=new Float32Array(t*3),r=new Float32Array(t);for(let e=0;e<t;e++)n[e*3]=Math.random(),n[e*3+1]=Math.random(),n[e*3+2]=Math.random(),r[e]=Math.random();let i=new ve;i.setAttribute(`position`,new V(n,3)),i.setAttribute(`aOwn`,new V(r,1)),this.mat=new Fe({vertexShader:Oy,fragmentShader:ky,uniforms:{uDrift:{value:[0,0]},uTime:{value:0},uAspect:{value:1},uYaw:{value:Math.PI/2},uSize:{value:.01},uPx:{value:400},uBox:{value:2},uFade:{value:1},uRatio:{value:1}},transparent:!0,depthTest:!1,depthWrite:!1}),this.points=new Te(i,this.mat),this.points.frustumCulled=!1,this.points.renderOrder=1e3,this.points.visible=!1}frame(e,t,n,r,i,a,o=1){let s=jy(n.h);if(this.points.visible=t&&s>0,!this.points.visible){this.last=null;return}let c=Math.max(1,n.h)*Math.tan(r*Math.PI/360),[l,u]=this.last&&Math.hypot(n.x-this.last.x,n.y-this.last.y)<60?[n.x-this.last.x,n.y-this.last.y]:[0,0];this.last={x:n.x,y:n.y};let d=Math.sin(n.tilt)*1.2*e,f=Math.hypot(i,1)*1.05;this.drift=[My(this.drift[0]+(Dy[0]*e-l-Math.cos(n.yaw)*d)/c,f),My(this.drift[1]+(Dy[1]*e-u-Math.sin(n.yaw)*d)/c,f)],this.time=(this.time+e)%(Ey*1e3);let p=this.mat.uniforms;p.uDrift.value=this.drift,p.uTime.value=this.time,p.uAspect.value=i,p.uYaw.value=n.yaw,p.uSize.value=Cy/c,p.uPx.value=a,p.uBox.value=f,p.uFade.value=s,p.uRatio.value=o}};function jy(e){return Math.min(1,Math.max(0,(400-e)/250))}function My(e,t){return((e+t)%(2*t)+2*t)%(2*t)-t}var Ny=1500,Py=750,Fy=450,Iy=193,Ly=111320,Ry=Py/Ly,zy=e=>Py/(Ly*Math.max(.05,Math.cos(e*Math.PI/180))),By=e=>Math.round(e*1e7)/1e7;function Vy(e){let t=Math.round(e.lat/Ry)*Ry;return{lat:By(t),lon:By(Math.round(e.lon/zy(t))*zy(t))}}function Hy(e){let t=$u(Vy(e)),n=[];for(let e of[0,1,-1])for(let r of[0,1,-1])n.push(Vy(t.toLngLat(r*Py,e*Py)));return n}function Uy(e){return`${e.lat.toFixed(5)},${e.lon.toFixed(5)}`}Object.assign(ki,{ground:`#d8d2c2`,farmland:`#d6d3b4`,green:`#a8c98a`,forest:`#8fb878`,sand:`#e6d6a8`,plaza:`#cfc9bb`,water:`#6aa6cc`,roadFill:`#565b63`,roadCasing:`#bdb7a8`,path:`#c4bba6`,rail:`#7d766a`});function Wy(e){return e<=18?e:18+(e-18)*.3}function Gy(e,t){let n=(e,t)=>(e+4096)*8192+(t+4096),r=new Map;e.forEach((e,t)=>{let[i,a,o,s]=qi(e.poly.outer);for(let e=Math.floor(a/32);e<=Math.floor(s/32);e++)for(let a=Math.floor(i/32);a<=Math.floor(o/32);a++){let i=n(a,e),o=r.get(i);o?o.push(t):r.set(i,[t])}});let i=new Map;for(let a=0;a<t.lines.length;a++){let o=t.lines[a];if(!(!o.traffic||o.passage||o.tunnel))for(let s=.5;s<o.len;s+=1.5){let o=t.point(a,s);for(let t of r.get(n(Math.floor(o[0]/32),Math.floor(o[1]/32)))??[]){let n=e[t].poly;Ji(o,n.outer)&&!n.holes.some(e=>Ji(o,e))&&i.set(t,(i.get(t)??0)+1)}}}return new Set(i.keys())}var Ky=[[49.8,-10.8,60.9,1.9],[24,122.9,45.6,146],[-47.5,112,-10,179],[5.5,60.8,37,97.4],[-11,95,20.5,119.3],[22.1,113.8,22.6,114.5],[-35,11.7,-17,41],[-17,22,-8,41],[-11.8,30.9,4.7,41.9]];function qy(e,t){return Ky.some(([n,r,i,a])=>e>=n&&e<=i&&t>=r&&t<=a)}function Jy(e,t,n){let r=[];for(let i of e){let e=i.tile.layers.poi;if(!e)continue;let a=2**i.z;for(let o=0;o<e.length;o++){let s=e.feature(o);if(s.type!==1)continue;let c=String(s.properties.subclass??``),l=c===`bus_stop`?`bus`:c===`tram_stop`?`tram`:c===`subway_entrance`?`subway`:null;if(!l)continue;let u=s.loadGeometry()[0]?.[0];if(!u||u.x<0||u.y<0||u.x>=e.extent||u.y>=e.extent)continue;let d=(i.x+u.x/e.extent)/a*360-180,f=Math.atan(Math.sinh(Math.PI*(1-2*(i.y+u.y/e.extent)/a)))*180/Math.PI,[p,m]=t.toLocal(d,f);Math.abs(p)>n||Math.abs(m)>n||r.push({kind:l,x:p,y:m,name:String(s.properties.name??``)})}}return r}function Yy(e,t,n){let r=[`townhall`,`station`,`museum`,`theatre`,`library`,`stadium`,`bus_station`,`ferry_terminal`,`cinema`,`marketplace`,`swimming_pool`,`sports_centre`],i=r.map(e=>[e,(t,n)=>n===e&&(e!==`station`||t===`railway`)]),a=new Map;for(let r of e){let e=r.tile.layers.poi;if(!e)continue;let o=2**r.z;for(let s=0;s<e.length;s++){let c=e.feature(s),l=String(c.properties.name??``).trim();if(c.type!==1||!l||l.length>40)continue;let u=String(c.properties.class??``),d=String(c.properties.subclass??``),f=i.find(([,e])=>e(u,d,l))?.[0];if(!f)continue;let p=c.loadGeometry()[0]?.[0];if(!p||p.x<0||p.y<0||p.x>=e.extent||p.y>=e.extent)continue;let m=(r.x+p.x/e.extent)/o*360-180,h=Math.atan(Math.sinh(Math.PI*(1-2*(r.y+p.y/e.extent)/o)))*180/Math.PI,[g,_]=t.toLocal(m,h);if(Math.abs(g)>n||Math.abs(_)>n)continue;let v=Number(c.properties.rank??99)+Math.hypot(g,_)/1e5,y=a.get(f);(!y||v<y.rank)&&a.set(f,{name:l,x:g,y:_,rank:v})}}let o=new Set;return r.flatMap(e=>a.get(e)??[]).filter(e=>!o.has(e.name)&&!!o.add(e.name)).slice(0,6).map(({name:e,x:t,y:n})=>({name:e,x:t,y:n}))}function Xy(e,t,n,r,i,a){let o=new L,s=[],c=[];for(let r of e){if(r.kind===`subway`){let{x:e,y:i,heading:o}=Kg(r.x,r.y,n,a);c.push({x:e,y:i,ground:t(e,i)+nb(t,e,i,4),heading:o});continue}let e=n.nearest(r.x,r.y,40,r.kind===`tram`?`tram`:`drive`)??n.nearest(r.x,r.y,40,`any`),i=0,o=1,l=r.x,u=r.y;if(e){let[t,s]=n.heading({line:e.line,s:e.s,dir:1}),[c,d]=n.point(e.line,e.s);i=Math.atan2(s,t),r.kind===`bus`?{x:l,y:u,side:o}=Qg(r.x,r.y,[c,d],[t,s],n.lines[e.line].w,a):o=(r.x-c)*-s+(r.y-d)*t>=0?1:-1}s.push({kind:r.kind,x:l,y:u,ground:t(l,u)+nb(t,l,u,3),heading:i,side:o})}return o.add(s_(s,i)),o.add(Yg(c,r)),o}var Zy=new Map,Qy=new Ce(3.4,28),$y=new WeakMap;function eb(e,t,n){let r=e.kind+!!e.invented,i=Zy.get(r);if(!i){let t=Ti(new Pe(bu(e.kind,!!e.invented)));t.colorSpace=me,Zy.set(r,i=new Le({map:t,transparent:!0,opacity:.75,side:2}))}let a=new q(Qy.clone(),i);return a.rotation.x=-Math.PI/2,a.position.set(e.x,t(e.x,e.y)+nb(n,e.x,e.y,tb)+.6,-e.y),a}var tb=3.4;function nb(e,t,n,r){let i=e(t,n),a=0;for(let o=0;o<16;o++){let s=o/16*Math.PI*2;for(let o of[.5,1])a=Math.max(a,e(t+r*o*Math.cos(s),n+r*o*Math.sin(s))-i)}return a}function rb(e,t,n){let r=e.grid,i=r.n,a=r.sizeM/(i-1),o=Math.max(0,Math.min(i-1.000001,(t+r.sizeM/2)/a)),s=Math.max(0,Math.min(i-1.000001,(n+r.sizeM/2)/a)),c=Math.floor(o),l=Math.floor(s),u=o-c,d=s-l,f=r.elev[l*i+c],p=r.elev[l*i+c+1],m=r.elev[(l+1)*i+c],h=r.elev[(l+1)*i+c+1],g=u+d<=1?f+(p-f)*u+(m-f)*d:h+(m-h)*(1-u)+(p-h)*(1-d);return e.terrain.y(g)}var ib=()=>new Promise(e=>setTimeout(e,0)),ab=class e{centre;model;roads;solids;water;streams;ribbons;stops;signs;buildingCount;static allowed=null;proj;half=Ny/2;constructor(e,t,n,r,i,a,o,s,c,l){this.centre=e,this.model=t,this.roads=n,this.solids=r,this.water=i,this.streams=a,this.ribbons=o,this.stops=s,this.signs=c,this.buildingCount=l,this.proj=$u(e),this.sights=ph(this.proj,Ny/2),this.tunnels=new Ua(n)}services=[];banks=[];garages=[];food=[];places=[];buildings=[];roofs=new Bv([]);lots=[];reserved=[];streetNames=[];marks=[];mark(e,t,n,r=!0){let i=$y.get(e);if(!i){let t=Ti(new Pe(e));t.colorSpace=me,$y.set(e,i=new Le({map:t,transparent:!0,opacity:.75,side:2}))}let a=new q(Qy.clone(),i);a.rotation.x=-Math.PI/2,a.position.set(t,this.groundY(t,n)+nb((e,t)=>this.groundY(e,t),t,n,tb)+this.solids.tallestNear(t,n,5)+.8,-n);let o={x:t,y:n,icon:e};return this.signs.add(a),r&&this.marks.push(o),{remove:()=>{this.signs.remove(a),a.geometry.dispose();let e=this.marks.indexOf(o);e>=0&&this.marks.splice(e,1)}}}sights;tunnels;static async load(t,n){let[r,i,a,o]=await Promise.all([wd(t,Ny,Iy),Sf(bf(t,Ny,14)),(E_(),Promise.resolve(null)),dp(t,Ny)]),s=Rf(i,t,Ny),c=s.features.lines.filter(e=>e.tunnel);s.features.lines=s.features.lines.filter(e=>!e.tunnel);let l=s.features.areas.map(e=>({...e,polys:e.polys.slice()})),u=[];for(let e of Jy(i,$u(t),Ny/2-8))e.kind===`subway`&&u.some(t=>t.kind===`subway`&&Math.hypot(t.x-e.x,t.y-e.y)<14)||u.push(e);await ib();let d=e=>(s.tallShare.get(e)??1)<wh,f=$u(t),p=Wh(s.buildings,s.heights,f,(e,t,n)=>{let r=f.toLngLat(t,n);return d(e)&&Th(r.lat,r.lon)}),m=s.buildings.map(e=>({poly:e.poly,height:Wy(e.height),minHeight:Wy(e.minHeight),estimated:!1,heightKnown:!0,id:e.id,realHeight:e.height,tile:e.tile,whole:e.whole}));Jh(r,m,s.features.sea);let h=jm(s.features.areas,Ny/2),g=ah(s.features.areas),_=xa(s.features.areas,s.features.lines,s.features.sea??[],Ny/2);Ca(r,_,s.features.sea??[]),await ib();let v=new Set(Dv(s.features.lines,m));for(let e of s.features.lines)e.passage&&!v.has(e)&&e.kind!==`path`&&c.push({...e,passage:!1,tunnel:!0});s.features.lines=s.features.lines.filter(e=>v.has(e));let{shapes:y}=await zv(m,s.features.lines,ib,(e,t)=>vd(r,e,t),Ny/2);await ib();let b=new mm(r,n,`#ffcc00`);if(b.overlay.cut=_.map(e=>e.poly),b.terrain.surface.material.alphaTest=.5,b.setExaggeration(1),b.showPin(!1),b.terrain.walls.visible=!1,b.terrain.surface.castShadow=!1,b.terrain.base.visible=!1,$m()||th(b.terrain.surface.material,n),await ib(),l_()){let e=ph($u(t),Ny/2);b.onBuildings=n=>{C_(n.geometry,e,t.lat,t.lon),T_(n.material)}}b.setBuildingSpecs(y),await ib();let x=Wm(s.features.areas,Ny/2);b.overlay.snow=by(t.lat),b.setFeatures(s.features);let S=Lh(s.colours,$u(t),d,o);b.setBuildingTint((e,t,n)=>{if(n.whole){let[r,i,a,o]=qi(n.whole.outer);[e,t]=[(r+a)/2,(i+o)/2]}return S.house(e,t,n)??S.at(e,t,n.id,n.tile)}),b.roofCounts=S.counts,b.heightCounts=p,await ib();let C=new Ku([...s.features.lines,...c],Ny/2,qy(t.lat,t.lon));await ib();let w=Gy(m,C),T=new xm([...s.features.areas,{kind:`water`,polys:h.map(e=>e.poly)}],s.features.lines,s.features.sea??[],Ny,g.map(e=>e.poly)),E=Sa(_),D=await io(C,(e,t)=>rb(b,e,t),ib,(e,t)=>T.at(e,t),E);b.group.add(D),await ib();let O=m.filter((e,t)=>!w.has(t)),k=new vm(y);qa(b.terrain.surface.geometry);let A=Xy(u,(e,t)=>rb(b,e,t),C,Lg(t.lat,t.lon),`picture`,qy(t.lat,t.lon));b.group.add(A);let ee=Lm(h,(e,t)=>rb(b,e,t));ee&&A.add(ee);let j=Qm(x,(e,t)=>rb(b,e,t));j&&A.add(j);let te=dh(g,(e,t)=>rb(b,e,t));te&&A.add(te);let ne=Va(C),M=Sa(g.map(e=>({poly:e.poly,quay:!0}))),N=Ma(_,b.grid,(e,t)=>rb(b,e,t),Ny/2,(e,t)=>ne(e,t)||M(e,t));N&&A.add(N);let P=Ra(C,(e,t)=>rb(b,e,t),E);if(P&&A.add(P),E_()){await ib();let e=new Sm(s.features.lines),n=B_({proj:$u(t),half:Ny/2,areas:l,cover:a,ground:(e,t)=>rb(b,e,t),onRoad:(e,t)=>C.onRoad(e,t),blocked:(t,n)=>k.inside(t,n)||T.at(t,n)||e.at(t,n)||ne(t,n)||M(t,n)}),r=Y_(n,(e,t)=>rb(b,e,t));k.addPosts(n.map(e=>({x:e.x,y:e.y,r:U_}))),r&&A.add(r),b.treeCount=n.length}let F=new e(t,b,C,k,T,new Sm(s.features.lines),D,u,A,m.length);F.buildings=y.filter(e=>e.minHeight<=2.6),F.roofs=new Bv(y.filter(e=>e.minHeight>2.6&&e.minHeight<12)),F.streetNames=$h(i,F.proj,Ny/2),F.reserved=pu(i,F.proj,Ny/2);let re=su(i,F.proj,1e9),I=Ny/2-8;for(let e of[...re.filter(e=>Math.abs(e.x)<I&&Math.abs(e.y)<I),...vu(re,F.proj,I,C)])F.services.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<(t.kind===e.kind?250:70))||F.services.push(e);let L=cu(i,F.proj,1e9);for(let e of[...L.filter(e=>Math.abs(e.x)<I&&Math.abs(e.y)<I),...vu(L,F.proj,I,C,[`bank`])])!F.banks.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<250)&&!F.services.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<70)&&F.banks.push(e);let ie=lu(i,F.proj,1e9);for(let e of[...ie.filter(e=>Math.abs(e.x)<I&&Math.abs(e.y)<I),...vu(ie,F.proj,I,C,[`garage`])])!F.garages.some(t=>Math.hypot(t.x-e.x,t.y-e.y)<400)&&![...F.services,...F.banks].some(t=>Math.hypot(t.x-e.x,t.y-e.y)<70)&&F.garages.push(e);F.places.push(...Hv(i,F.proj,I));let R=du(i,F.proj,1e9),ae=vu(R.map(e=>({...e,kind:`food`})),F.proj,I,C,[`food`]).map(e=>({...e,food:`restaurant`})),oe=new au(60);for(let e of[...R.filter(e=>Math.abs(e.x)<I&&Math.abs(e.y)<I),...ae])oe.near(e.x,e.y,60)||(F.food.push(e),oe.add(e));for(let e of F.services)A.add(eb(e,(e,t)=>rb(b,e,t)+k.tallestNear(e,t,5)+.2,(e,t)=>rb(b,e,t)));F.sights.length||F.sights.push(...Yy(i,F.proj,Ny/2-8)),await ib();let se=F.sights.map(e=>[e.x,e.y]);return F.lots=hg(O.filter(e=>e.minHeight<1).map(e=>({poly:e.poly,height:e.realHeight,id:e.id})),{areas:s.features.areas,lines:s.features.lines,keepClear:[...se,...F.services.map(e=>[e.x,e.y]),...F.banks.map(e=>[e.x,e.y]),...F.garages.map(e=>[e.x,e.y]),...F.reserved.map(e=>[e.x,e.y])],sights:se,streets:eg(i,F.proj,Ny/2),half:Ny/2}),F}get leftHand(){return qy(this.centre.lat,this.centre.lon)}get thin(){return this.buildingCount<150||this.roads.streetKm<5||this.buildingCount/this.roads.streetKm<4}groundY(e,t){return rb(this.model,e,t)}inWater(e,t){return this.water.at(e,t)&&!this.roads.onRoad(e,t)}inStream(e,t){return this.streams.at(e,t)&&!this.roads.onRoad(e,t)}free(e,t,n){if(Math.abs(e)>this.half-6||Math.abs(t)>this.half-6||this.solids.inside(e,t)||this.inWater(e,t))return!1;let r={x:e,y:t};return!this.solids.push(r,n)}needsRecentre(t,n){if(Math.hypot(t,n)<=Fy)return null;let r=Vy(this.proj.toLngLat(t,n));return e.allowed&&!e.allowed.has(Uy(r))||Uy(r)===Uy(this.centre)?null:r}dispose(){uo(this.ribbons),this.signs.traverse(e=>e.geometry?.dispose()),this.signs.traverse(e=>e.isInstancedMesh&&e.dispose()),this.model.dispose()}},ob=`3da-party`,sb=1e5,cb=[`party`,`games night`,`film night`,`birthday party`],lb=1200,ub=800;function db(e,t=0){return Math.round(20+Math.max(0,e)/9+(t>0?6+t/6:0))}var fb=300,pb=2,mb=3,hb=30;function gb(e,t){let n=0;for(let t=1;t<e.length;t++)n+=Math.hypot(e[t][0]-e[t-1][0],e[t][1]-e[t-1][1]);let r=[],i=[],a=0;for(let n=1;n<e.length;n++){let[o,s]=e[n-1],[c,l]=e[n],u=Math.hypot(c-o,l-s);for(let e=0;e<u;e+=pb)r.push(a+e),i.push(t(o+(c-o)*e/u,s+(l-s)*e/u));a+=u}let o=0;for(;o<r.length;){if(n-r[o]>fb||i[o]){o++;continue}let t=o;for(;t<r.length&&!i[t];)t++;let a=0,s=t;for(;s<r.length&&a<hb;)a=i[s++]?a+1:0;if(t-o<mb||a>=hb){o=t;continue}let c=o;for(;c>0&&!i[c-1];)c--;return{walk:n-r[c],stop:_b(e,Math.max(0,r[c]-4))}}return null}function _b(e,t){let n=t;for(let t=1;t<e.length;t++){let[r,i]=e[t-1],[a,o]=e[t],s=Math.hypot(a-r,o-i);if(n<=s&&s>0)return[r+(a-r)*n/s,i+(o-i)*n/s];n-=s}return e[e.length-1]}function vb(e){let t=e.filter(e=>e.metres>=150),n=(e,t)=>Math.abs(e.metres-ub)-Math.abs(t.metres-ub),r=t.filter(e=>e.metres>=450&&e.metres<=1200),i=r.filter(e=>!e.invented);if(i.length)return[...i].sort(n)[0];if(r.length)return[...r].sort(n)[0];let a=e=>e.metres<450?450-e.metres:e.metres-lb;return[...t].sort((e,t)=>a(e)-a(t))[0]??null}var yb=e=>{let t=e;return t&&typeof t.lat==`number`&&typeof t.lon==`number`&&Math.abs(t.lat)<=85&&Math.abs(t.lon)<=180?{lat:t.lat,lon:t.lon}:null};function bb(e){let t={paid:``,places:{},best:{},warned:!1};try{let n=JSON.parse(e??`null`);if(!n||typeof n!=`object`)return t;let r={};if(n.places&&typeof n.places==`object`)for(let[e,t]of Object.entries(n.places)){let n=yb(t?.shop),i=yb(t?.pick);if(!n||!i||t.food!==`restaurant`&&t.food!==`shop`)continue;let a=t.lane,o=yb(a?.door),s=a&&o&&typeof a.walk==`number`&&Number.isFinite(a.walk)?{walk:Math.max(0,Math.min(150,Math.round(a.walk))),corner:a.corner===!0,door:o}:void 0;r[e]={food:t.food,invented:t.invented===!0,shop:n,pick:i,...s?{lane:s}:{}}}let i={};if(n.best&&typeof n.best==`object`)for(let[e,t]of Object.entries(n.best))typeof t==`number`&&Number.isFinite(t)&&t>0&&(i[e]=Math.round(t));return{paid:typeof n.paid==`string`&&/^\d{4}-\d{2}-\d{2}$/.test(n.paid)?n.paid:``,places:r,best:i,warned:n.warned===!0}}catch{return t}}function xb(){try{return bb(localStorage.getItem(ob))}catch{return bb(null)}}function Sb(e){try{localStorage.setItem(ob,JSON.stringify({v:1,...e}))}catch{}}function Cb(e,t){return e.paid!==t}var wb=(e,t)=>Array.from(e).slice(0,t).join(``);function Tb(e){let t=Math.round(e.home.lat*sb),n=Math.round(e.home.lon*sb),r=[e.door,e.shop,e.pick].flatMap(e=>[Math.round(e.lat*sb)-t,Math.round(e.lon*sb)-n]),i=JSON.stringify([1,wb(e.name,16),wb(e.by,16),Math.round(e.seconds),wb(e.place,40),e.occasion,e.food===`shop`?`s`:`r`,+!!e.invented,Math.round(e.walk),+!!e.corner,+!!e.back,t,n,...r]),a=``;for(let e of new TextEncoder().encode(i))a+=String.fromCharCode(e);return btoa(a).replace(/\+/g,`-`).replace(/\//g,`_`).replace(/=+$/,``)}function Eb(e){try{let t=atob(e.replace(/-/g,`+`).replace(/_/g,`/`)),n=JSON.parse(new TextDecoder().decode(Uint8Array.from(t,e=>e.charCodeAt(0))));if(!Array.isArray(n)||n[0]!==1||n.length!==19)return null;let[,r,i,a,o,s,c,l,u,d,f,...p]=n;if(typeof r!=`string`||typeof i!=`string`||typeof o!=`string`||c!==`r`&&c!==`s`||![a,s,l,u,d,f,...p].every(e=>typeof e==`number`&&Number.isFinite(e)))return null;let[m,h,...g]=p,_=.05*sb/Math.max(.1,Math.cos(m/sb*(Math.PI/180)));if(Math.abs(m)>85*sb||Math.abs(h)>180*sb||g.some((e,t)=>Math.abs(e)>(t%2?_:.05*sb)))return null;let v=e=>({lat:(m+g[e*2])/sb,lon:(h+g[e*2+1])/sb});return{name:wb(r.trim(),16),by:wb(i.trim(),16),seconds:Math.max(0,Math.min(3600,Math.round(a))),place:wb(o.trim(),40),occasion:cb[s]?s:0,food:c===`s`?`shop`:`restaurant`,invented:l===1,home:{lat:m/sb,lon:h/sb},door:v(0),shop:v(1),pick:v(2),walk:Math.max(0,Math.min(150,Math.round(u))),corner:d===1,back:f===1}}catch{return null}}var Db=[{id:`convertible`,kind:`sedan`,look:`convertible`,colour:`#efe6c8`,top:24,acc:7,dent:1.6,from:0,price:2e3},{id:`limo`,kind:`sedan`,look:`limo`,colour:`#1b1d21`,top:26,acc:6.5,dent:1.2,len:6.2,from:2,price:3e3},{id:`coupe`,kind:`sport`,look:`coupe`,colour:`#1f4d3a`,top:42,acc:13,dent:1.2,from:4,price:4e3}],Ob=(e,t)=>Math.round(8+e/t),kb=[150,350],Ab=[{id:`round`,kind:`sedan`,look:`round`,colour:`#9cc3d5`,top:21,acc:6,dent:1,len:3.7,from:1/0,price:0,level:3,task:{what:`near`,n:5},way:[700,1100]},{id:`truck`,kind:`van`,look:`truck`,colour:`#d9782d`,top:16,acc:4,dent:1,len:6.9,from:1/0,price:0,level:6,task:{what:`stops`,n:5},way:[200,400]},{id:`roadster`,kind:`sport`,look:`roadster`,colour:`#e8c21a`,top:40,acc:12,dent:2.5,from:1/0,price:0,level:9,task:{what:`clock`,n:12},way:[900,1400]}],jb=[...Db,...Ab],Mb=jb.map(e=>e.id),Nb=e=>typeof e==`string`&&Mb.includes(e),Pb=e=>jb.find(t=>t.id===e),Fb=e=>typeof e==`string`&&Ab.some(t=>t.id===e),Ib=e=>Ab.find(t=>t.id===e),Lb=(e,t)=>t>=Ib(e).level,Rb=e=>Math.max(0,Math.min(8,Math.floor(e)));function zb(e){let t=Rb(e);return[450+t*80,800+t*100]}var Bb=e=>Math.min(300,200+Rb(e)*15);function Vb(e,t=[],n=Math.random){let r=Db.filter(t=>t.from<=Rb(e));return r.find(e=>!t.includes(e.id))??r[Math.min(r.length-1,Math.floor(n()*r.length))]}var Hb=e=>Math.round(Pb(e).price*.4/10)*10,Ub=[`#1d5e35`,`#21693b`,`#1a5530`].map(e=>new B({color:e,roughness:.9})),Wb=new B({color:`#5a3a22`,roughness:.95}),Gb=new B({color:`#2a2622`,roughness:.8}),Kb=new Le({color:`#ffd84a`}),qb=[`#ff4a3d`,`#ffd23a`,`#4a8bff`,`#fff4d6`],Jb=qb.map(e=>new Le({color:e})),Yb=new Le({color:`#ffd76a`,transparent:!0,opacity:.2,depthWrite:!1,side:2}),Xb=new le(.19,8,6),Zb=[[2.1,2.7,.6],[1.6,2.3,1.95],[1.05,1.95,3.3]],Qb=Zb.map(([e,t])=>new $e(e,t,12)),$b=new a(.22,.27,.85,8),ex=new Ke(.44),tx=new Ce(4,28);function nx(){let e=new L,t=new q($b,Wb);t.position.y=.42,e.add(t),Zb.forEach(([,t,n],r)=>{let i=new q(Qb[r],Ub[r%Ub.length]);i.position.y=n+t/2,i.castShadow=!0,e.add(i)});let n=new q(ex,Kb);n.position.y=Zb[2][2]+Zb[2][1]+.25,e.add(n);for(let t=0;t<30;t++){let n=4.9-t/29*4,r=0;for(let[e,t,i]of Zb)n>=i&&n<=i+t&&(r=Math.max(r,e*(1-(n-i)/t)));let i=t*2.4,a=new q(Xb,Jb[t%Jb.length]);a.position.set(Math.cos(i)*(r+.07),n,Math.sin(i)*(r+.07)),e.add(a)}let r=new q(tx,Yb);return r.rotation.x=-Math.PI/2,r.position.y=.08,e.add(r),e}var rx=new z;function ix(e){Jb.forEach((t,n)=>{let r=.55+.45*Math.sin(e*2.6+n*1.7);t.color.set(qb[n]).lerp(rx.set(`#2a2a2a`),1-r)}),Yb.opacity=.16+.06*Math.sin(e*1.3)}var ax=3.2,ox=.7,sx=.62,cx=new $e(ox,ax,10),lx=new a(.11,.11,.6,6),ux=new Ge(1,1,1),dx=new Map;function fx(e,t=!1){let n=e+(t?`!`:``),r=dx.get(n);return r||dx.set(n,r=t?new Le({color:e}):new B({color:e,roughness:.6,metalness:.05})),r}function px(e,t,n,r,i,a,o,s=!1){let c=new q(ux,fx(e,s));return c.scale.set(t,n,r),c.position.set(i,a,o),c.castShadow=!s,c}function mx(){let e=new L,t=new q(cx,Ub[0]);t.rotation.z=Math.PI/2,t.castShadow=!0,e.add(t);let n=new q(lx,Wb);n.rotation.z=Math.PI/2,n.position.x=1.85,e.add(n);for(let t of[-.45,.7]){let n=new q(ux,Gb);n.scale.set(.09,.07,1.6),n.position.set(t,ox*(t+ax/2)/ax+.03,0),e.add(n)}return e}var hx=new et(.2,.07,6,14),gx=new le(.1,8,6);function _x(e){let t=new z(e);return t.r>.55&&t.g<.45&&t.b<.45}function vx(e=``){let t=new L,n=e&&_x(e)?`#1f8a4c`:`#d42a37`,r=`#ffd34d`;t.add(px(n,1.25,.75,1.25,0,.375,0)),t.add(px(r,1.27,.77,.17,0,.375,0),px(r,.17,.77,1.27,0,.375,0));for(let e of[Math.PI/4,-Math.PI/4]){let n=new q(hx,fx(r));n.rotation.set(Math.PI/2-.5,e,0),n.position.y=.85,t.add(n)}let i=new q(gx,fx(r));return i.position.y=.8,t.add(i),t}function yx(e,t){let n=new L,r=`#9a6436`,i=`#e8d3a2`;n.add(px(r,1.35,.6,.62,0,1,0));for(let[e,r,i]of[[.45,.17,0],[.45,-.17,1],[-.45,.17,1],[-.45,-.17,0]]){let a=new L;a.position.set(e,.78,r),a.add(px(`#4a3020`,.12,.78,.12,0,-.39,0)),a.userData.k=i,t.legs.push(a),n.add(a)}let a=px(r,.26,.6,.28,.62,1.38,0);a.rotation.z=-.5,n.add(a),n.add(px(r,.44,.27,.27,.9,1.65,0));let o=new q(gx,fx(e?`#ff2a2a`:`#2b1d14`,e));o.position.set(1.13,1.63,0),e&&o.scale.setScalar(1.3),n.add(o);for(let e of[1,-1]){let t=px(i,.08,.62,.08,.82,2,.16*e);t.rotation.set(.75*e,0,.35),n.add(t);let r=px(i,.07,.36,.07,.92,2.12,.34*e);r.rotation.set(1.2*e,0,-.2),n.add(r);let a=px(i,.07,.3,.07,.72,2.25,.36*e);a.rotation.set(.9*e,0,.7),n.add(a)}return n.add(px(`#f2efe6`,.12,.14,.14,-.66,1.15,0)),n}function bx(e,t){let n=new L,r=`#b3141f`,i=`#e2b84e`,a={legs:[]},o=t/2+.2;for(let t of[o,-o]){let a=Math.sign(t);n.add(px(r,e+.6,.85,.34,-.1,.78,t)),n.add(px(i,e+.62,.09,.09,-.1,1.24,t+a*.15)),n.add(px(i,e+1.6,.08,.1,.3,.06,t));let o=px(i,.6,.08,.1,e/2+1.15,.3,t);o.rotation.z=1.1,n.add(o);for(let r of[-e/3,e/3])n.add(px(i,.08,.32,.08,r,.2,t))}n.add(px(r,.3,1.15,t+.74,-e/2-.45,.92,0)),n.add(px(i,.09,.09,t+.76,-e/2-.62,1.52,0));let s=px(r,.14,.75,t+.74,e/2+.38,.72,0);s.rotation.z=-.5,n.add(s);let c=e/2+2.3;for(let[t,r]of[[.62,!0],[-.62,!1]]){let i=yx(r,a);i.position.set(c,0,t),n.add(i),n.add(px(`#3a2a20`,1.45,.05,.05,e/2+1,.95,t))}return n.userData.deer=a,n}function xx(){let e=new L;e.add(px(`#b3141f`,1.1,.22,.55,0,.3,0)),e.add(px(`#b3141f`,.1,.4,.55,-.55,.5,0));for(let t of[.25,-.25]){e.add(px(`#e2b84e`,1.3,.06,.06,.1,.1,t));let n=px(`#e2b84e`,.3,.06,.06,.78,.2,t);n.rotation.z=1,e.add(n)}return e}function Sx(e){if(xl())return jl(e);let t=.35+e.spec.body;return e.kind===`bus`||e.kind===`tram`||e.kind===`train`?t+.05:e.kind===`van`?t+.02:e.look===`truck`?t+.75:e.look===`convertible`||e.look===`roadster`?t+.42:t+.6}function Cx(e,t){if(e===`sled`)return bx(t.spec.len,t.spec.wid);let n=Sx(t);if(e===`tree`){let e=mx();return e.position.set(-.25,n+sx,0),e}let r=vx(t.colour);return r.position.set(-.25,n,0),r}function wx(e){if(e===`sled`){let e=xx();return e.position.set(-1.3,0,0),e}if(e===`tree`){let e=mx();return e.scale.setScalar(.6),e.position.set(.1,1.45,.42),e}let t=vx();return t.scale.setScalar(.4),t.position.set(.42,.85,0),t}function Tx(e,t,n){let r=e.userData.deer;if(!r)return;let i=Math.min(.55,n*.06);for(let e of r.legs)e.rotation.z=Math.sin(t+e.userData.k*Math.PI)*i}var Ex=1.1,Dx=8,Ox=150*Math.PI/180,kx=.25,Ax=60,jx=140*Math.PI/180,Mx=2,Nx=2,Px=40,Fx=Array.from({length:30},(e,t)=>Px*t*(t+1)*(2*t+1)/6);function Ix(e){return e>=29?6:Math.min(5,Math.floor(e/5))}function Lx(e){let t=0;for(;t+1<Fx.length&&e>=Fx[t+1];)t++;return{level:t,from:Fx[t],next:Fx[t+1]??null}}function Rx(e){return Lx(e).level+1}function zx(e){return Math.max(Lx(e).from,e-10)}function Bx(e,t){let n=Math.max(0,Math.min(1,1-e/Ex));return Math.round(10+15*n)+(t>7?5:0)}function Vx(e){return Math.min(Ax,Math.round(8+14*e))}var Hx=`3da-skill`,Ux={total:0,near:0,drift:0,spin:0,escape:0,perfect:0,rival:0,bestChain:0,bestCombo:0};function Wx(e){try{let t=JSON.parse(e??``),n=e=>typeof e==`number`&&Number.isFinite(e)&&e>0?Math.floor(e):0;return{total:n(t.total),near:n(t.near),drift:n(t.drift),spin:n(t.spin),escape:n(t.escape),perfect:n(t.perfect),rival:n(t.rival),bestChain:n(t.bestChain),bestCombo:n(t.bestCombo)}}catch{return{...Ux}}}function Gx(){try{return Wx(localStorage.getItem(Hx))}catch{return{...Ux}}}function Kx(e){try{localStorage.setItem(Hx,JSON.stringify(e))}catch{}}function qx(e,t){let n=1/0,r=Math.cos(e.th),i=Math.sin(e.th),a=Math.cos(t.th),o=Math.sin(t.th);for(let s of e.offs)for(let c of t.offs){let l=Math.hypot(t.x+a*t.a*c-(e.x+r*e.a*s),t.y+o*t.a*c-(e.y+i*e.a*s));n=Math.min(n,l-e.r-t.r)}return n}function Jx(e){let t=Math.cos(e.th),n=Math.sin(e.th),r=e.vx*t+e.vy*n,i=e.vx*n-e.vy*t;return r<=1?0:Math.atan2(Math.abs(i),r)}function Yx(e){let t=Math.cos(e.th),n=Math.sin(e.th);return Math.hypot(e.vx,e.vy)<1?0:Math.atan2(Math.abs(e.vx*n-e.vy*t),e.vx*t+e.vy*n)}var Xx=e=>Math.atan2(Math.sin(e),Math.cos(e)),Zx=class{keep;save;combo=0;pending=0;quiet=0;driftS=0;straightS=0;passing=new Map;passed=new Map;clock=0;crashAt=-99;spinRot=0;spinOn=!1;spun=!1;spinOff=0;lastTh=null;constructor(e={...Ux},t=()=>void 0){this.keep=t,this.save=e}step(e,t,n,r,i=!1){this.clock+=e;for(let[e,t]of this.passed)this.clock-t>Dx&&this.passed.delete(e);if(!t){this.passing.clear(),this.driftS=0,this.endSpin(),this.lastTh=null,this.bank(r);return}if(i||t.knock>=4){this.driftS=0,this.endSpin();for(let e of this.passing.values())e.touched=!0;if(this.pending>0&&r({kind:`lost`,points:this.pending}),this.combo=0,this.pending=0,this.quiet=0,this.clock-this.crashAt>=Nx){this.crashAt=this.clock;let e=this.save,t=e.total;e.total=zx(t),t!==e.total&&this.keep(e),t>0&&r({kind:`crash`,points:t-e.total,total:e.total})}}let a=Math.hypot(t.vx,t.vy),o=new Set;for(let[e,i]of n){let n=Math.hypot(i.x-t.x,i.y-t.y),s=this.passing.get(e);if(n>16){s&&this.endPass(e,s,r);continue}o.add(e);let c=qx(t,i);if(!s){if(c>1.1*3)continue;s={gap:1/0,rel:0,touched:!1,len:i.spec.len},this.passing.set(e,s)}(c<.08||t.knock>1&&c<.6)&&(s.touched=!0),c<s.gap&&(s.gap=c,s.rel=a>=9?Math.hypot(t.vx-i.vx,t.vy-i.vy):0)}for(let[e,t]of this.passing)o.has(e)||this.endPass(e,t,r);let s=Yx(t),c=a>=5&&s>=.33&&s<=Ox;if(c)this.driftS+=e,this.straightS=0,this.driftS>=.45&&(this.quiet=0);else if(this.driftS>0&&(this.straightS+=e,this.straightS>=kx)){let e=this.driftS;this.driftS=0,this.straightS=0,e>=.45&&this.add(`drift`,Vx(e),r)}let l=this.lastTh===null?0:Xx(t.th-this.lastTh);this.lastTh=t.th,!this.spinOn&&c&&(this.spinOn=!0),this.spinOn&&(a>=Mx&&Yx(t)>=.33?(this.spinRot+=l,this.spinOff=0,this.quiet=0):((this.spinOff+=e)>=kx||a<Mx)&&this.endSpin(),this.spinOn&&!this.spun&&Math.abs(this.spinRot)>=jx&&(this.spun=!0,this.add(`spin`,40,r))),this.combo>0&&(this.quiet+=e,this.quiet>=3&&this.driftS===0&&this.bank(r))}endSpin(){this.spinOn=!1,this.spun=!1,this.spinRot=0,this.spinOff=0}bonus(e,t,n=1){let r=Math.round((e===`escape`||e===`perfect`?30:150)*Math.max(1,n)),i=this.save,a=Lx(i.total).level;i.total+=r,i[e]++;let o=Lx(i.total).level;this.keep(i),t({kind:`bonus`,what:e,points:r,total:i.total,levelUp:o>a?o:null})}endPass(e,t,n){this.passing.delete(e),t.touched||t.gap>1.1||t.rel<7||this.passed.has(e)||(this.passed.set(e,this.clock),this.add(`near`,Bx(Math.max(0,t.gap),t.len),n))}add(e,t,n){this.combo++,this.quiet=0;let r=t*Math.min(5,this.combo);this.pending+=r,this.save[e]++,n({kind:`move`,move:e,points:r,combo:this.combo,pending:this.pending})}bank(e){if(this.combo===0)return;let t=Lx(this.save.total).level,n=this.save;n.total+=this.pending,n.bestChain=Math.max(n.bestChain,this.pending),n.bestCombo=Math.max(n.bestCombo,this.combo);let r=Lx(n.total).level;e({kind:`banked`,points:this.pending,combo:this.combo,total:n.total,levelUp:r>t?r:null}),this.combo=0,this.pending=0,this.quiet=0,this.keep(n)}},Qx=2.4,$x=4,eS=.5,tS=1.6,nS=1.3,rS=1.2,iS=.5;function aS(e,t,n,r){let[i,a]=e.lanePoint(n,r),[o,s]=e.heading(n);return t(i,a,nS)&&t(i+o*tS,a+s*tS,rS)&&t(i-o*tS,a-s*tS,rS)}function oS(e,t,n){let r=e.lines[n.line],i=r.w/2+1;if(aS(e,t,n,i))return{place:n,side:i};for(let a=$x;a<=24;a+=$x)for(let o of[n.s+a,n.s-a]){if(o<tS||o>r.len-tS)continue;let a={...n,s:o};if(aS(e,t,a,i))return{place:a,side:i}}for(let r=i-eS;r>0;r-=eS)if(aS(e,t,n,r))return{place:n,side:r};return{place:n,side:0}}function sS(e,t,n,r){let i=([e,n])=>t(e,n,iS),[a,o]=e.heading(n),[s,c]=e.lanePoint(n,r),l=e.lanePoint(n,r-Qx);return[e.lanePoint(n,r+2.4),l,[s-a*3.6,c-o*3.6],[s+a*3.6,c+o*3.6]].find(i)??l}var cS=[45,140],lS=[40,110],uS=[120,280],dS=[90,230],fS=[80,320],pS=[200,400],mS=[220,380],hS=[160,230],gS=50,_S=6,vS=18,yS=25,bS=5,xS=.25,SS=Math.SQRT1_2,CS=.6,wS=30,TS=5,ES=6;function DS(e,t,n,r){let i=e.nearest(t,n,wS,`traffic`)??e.nearest(t,n,wS,`drive`);if(!i)return null;let[a,o]=e.heading({line:i.line,s:i.s,dir:1}),s=a*Math.cos(r)+o*Math.sin(r)>=0?1:-1;return{line:i.line,s:i.s,dir:Xu(e.lines[i.line],s)?s:s>0?-1:1}}function OS(e,t,n,r=Math.random){let i={...t},a=t=>e.lines[t].traffic&&!e.lines[t].tunnel,o=t=>a(t.line)&&Xu(e.lines[t.line],t.dir);Xu(e.lines[i.line],i.dir)||(i.dir=i.dir>0?-1:1);let s=e=>e[Math.floor(r()*e.length)];for(let t=n;t>0;t-=bS){let{line:n,dir:a}=i;if(e.advance(i,Math.min(bS,t),`drive`,(t,n)=>{let a=t.filter(o);if(!a.length)return null;let c=r()<xS;if(n)return c?s(a):null;let[l,u]=e.heading(i),d=a.map(t=>{let[n,r]=e.heading(t);return{o:t,dot:n*l+r*u}}),f=d.reduce((e,t)=>t.dot>e.dot?t:e);if(!c&&f.dot>=SS)return f.o;let p=d.filter(e=>e.dot>-SS);return s((p.length?p:d).map(e=>e.o))}),i.line===n&&i.dir!==a)return null}if(!a(i.line))return null;let[c,l]=e.point(t.line,t.s),[u,d]=e.point(i.line,i.s);return Math.hypot(u-c,d-l)<n*CS?null:i}function kS(e,t,n){let r=n.length;if(r<2)return t;let[i,a]=n[r-1],o=r-2;for(;o>0&&Math.hypot(i-n[o][0],a-n[o][1])<TS;)o--;let s=i-n[o][0],c=a-n[o][1],l=Math.hypot(s,c);if(l<1)return t;let[u,d]=e.heading({line:t.line,s:t.s,dir:1}),f=(s*u+c*d)/l;return Math.abs(f)<.5?t:{...t,dir:f>0?1:-1}}function AS(e,t,n,r=Math.random){let{oneway:i}=e.lines[t];if(i)return i;let a=i=>{let a=0;for(let o=0;o<ES;o++)OS(e,{line:t,s:n,dir:i},cS[1],r)&&a++;return a},o=a(1);return o<ES/2&&a(-1)>o?-1:1}function jS(e,t,n,r,i,a=Math.random){let o=DS(e,t,n,r);if(!o)return[];let s=i-60,c=[],l=([t,n])=>{let r=OS(e,o,t+a()*(n-t),a);if(!r)return;let i=e.point(r.line,r.s);Math.abs(i[0])<s&&Math.abs(i[1])<s&&c.push(i)};for(let e=0;e<_S;e++)l(mS);if(c.length<2)for(let e=0;e<_S;e++)l(hS);for(let e=0;e<vS&&!c.length;e++)l(e%2?mS:hS);return c}function MS(e,t,n){let r=n-60,i=e.filter(e=>Math.abs(e.x)<r&&Math.abs(e.y)<r),a=new Set;for(let[e,n]of t){let t=null,r=1/0;for(let a of i){let i=Math.hypot(a.x-e,a.y-n);if(i>gS)continue;let o=i+(a.kind===`house`?0:gS);o<r&&([t,r]=[a,o])}t&&a.add(t)}return[...a]}function NS(e,t){if(e.length<2)return!0;let[n,r]=e[0],i=yS;for(let t=1;t<e.length&&i>0;t++){let[a,o]=e[t-1],[s,c]=e[t],l=Math.hypot(s-a,c-o),u=l>0?Math.min(1,i/l):0;n=a+(s-a)*u,r=o+(c-o)*u,i-=l}let a=n-e[0][0],o=r-e[0][1];return Math.hypot(a,o)<1||a*Math.cos(t)+o*Math.sin(t)>0}function PS(e,t,n,r,i){let[a,o]=pS,s=(a+o)/2,c=[],l=[];for(let i of e){let e=t(i);if(e){if(e.metres<a||e.metres>o)l.push({home:i,metres:e.metres});else if(!NS(e.pts,n))c.push(i);else{let e=r(i,a,o);if(e)return{home:i,laid:e}}}}for(let e of c){let t=r(e,a,o);if(t)return{home:e,laid:t}}l.sort((e,t)=>Math.abs(e.metres-s)-Math.abs(t.metres-s));for(let{home:e,metres:t}of l){if(t<i||t>600)continue;let n=r(e,i,600);if(n)return{home:e,laid:n}}return null}var FS=42,IS=new Le({color:`#2b2f36`,transparent:!0,opacity:.55,depthTest:!1,depthWrite:!1}),LS=1100,RS=3.4,zS=13,BS=26,VS=70,HS=6.2,US=.4,WS=4,GS=18,KS=30,qS=6,JS=8,YS=e=>e===`tram`||e===`train`?e:null,XS=e=>Math.atan2(Math.sin(e),Math.cos(e)),ZS=160,QS=7,$S=.5,eC=9,tC=3,nC=.9,rC=.3,iC=(e,t,n)=>Math.max(t,Math.min(n,e)),aC=e=>e[Math.floor(Math.random()*e.length)],oC=14,sC=1.5,cC=35,lC=2e3,uC=1.6,dC=80,fC=1e6,pC=50,mC=.5,hC=.85,gC=30,_C=4,vC=2;function yC(e,t,n){return e<=_C?!1:!n||e>t*vC}var bC=[[250,550,7],[350,700,7.5],[450,850,8],[550,1e3,8.5],[650,1200,9]],xC=bC.map(([e,t])=>[e,t]);function SC(){let e=gs({shirt:`#ffd400`,trousers:`#2b3a55`,skin:`#e6bd98`,hair:`#4a3020`}),t=new q(new Re(1.25,1.75,28),new Le({color:`#ffd400`,side:2,transparent:!0,opacity:.9,depthWrite:!1}));return t.rotation.x=-Math.PI/2,t.position.y=.6,e.add(t),Qa(e),e}var CC=[`#ff8a2a`,`#ffd400`,`#ff5a4d`,`#2a2a2a`,`#1c1c1c`];function wC(e){let t=new L,n=(t,n)=>{let r=new q(t,new Le({color:e,side:2,transparent:!0,opacity:n,depthWrite:!1}));return r.rotation.x=-Math.PI/2,r.position.y=.7,r};return t.add(n(new Re(3.7,5,44),.95),n(new Ce(3.7,44),.25)),t}var TC=`#ffffff`;function EC(e,t){for(let n of e.children)n.material.color.set(t)}var DC=class{canvas;small;renderer;scene=new Be;camera=new be(FS,1,2,4e3);sun=new n(`#fff4e0`,2.5);world;cars=[];people=[];crowd=new ys(50);me={x:0,y:0,th:0,vx:0,vy:0,hp:100,mesh:SC(),pose:{phase:0,swing:0}};car=null;money=0;get cash(){return this.money}set cash(e){let t=this.money;this.money=Math.min(fC,Math.max(0,Number.isFinite(e)?e:0)),this.money===1e6&&t<1e6&&t>0&&this.onToast(H.maxCash(U(fC)),`good`)}delivered=0;heat=0;heatTop=0;job=null;pickups=[];cam={x:0,y:0,h:90};director=null;descent=0;descentFrom=0;rising=!1;viewR=100;clock=0;spawnT=0;copT=0;caughtT=0;soft=!1;noWay=0;bridged=new Map;blowT=0;blown=null;routeT=0;routePts=null;routeAt=null;routeM=null;aim=null;routeTo=null;routeLine=new q(new ve,new Le({color:eu,transparent:!0,opacity:.6,side:2,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));auto=!1;showRoute=!1;mine=null;bore=null;shadows=[];ghost=new q(new Ie(1,1).rotateX(-Math.PI/2),new Le({color:`#ffd400`,transparent:!0,opacity:.6,depthTest:!1,depthWrite:!1}));mineRing=new q(new Re(3.3,3.8,40),new Le({color:`#ffffff`,side:2,transparent:!0,opacity:.85,depthWrite:!1}));autoSpeed=16;autoAvoid=!0;autoStuck=0;autoBest=1/0;autoGoal=null;autoWalk=!1;autoBack=0;offenceAt=0;loading=!1;loadVersion=0;retryAt=0;frozen=0;smoke=[];smokeT=0;sprayT=0;sinking=null;dry=[0,0];noSmoke=!1;render=!0;corner=null;camLock=null;camV=[0,0];snapIds=new WeakMap;snapNext=0;puppets=new Map;puppetPeople=new Map;puppetRings=[];wayN=0;waySent=-1;waySentAt=0;wayShown=-1;nextAt=null;pre=null;adaptive=!navigator.webdriver;fullRatio=1;ratio=1;pace={t:0,n:0,hold:0,calm:0,wait:9,sinceRaise:1e9,before:0,useless:0};onToast=()=>void 0;onFlash=()=>void 0;onRide=()=>void 0;onSquare=()=>void 0;onSave=()=>void 0;actions=[];hints=[];ticks=[];held=!1;guide=null;visit=null;visitMesh=wC($l.home);bell=null;bellMark=null;waiting=null;startCar=null;startMesh=wC(`#ffd400`);markStart=!1;insideS=0;guideMark=null;special=null;door=null;onSpecialTaken=()=>void 0;onSpecialDone=()=>void 0;onSpecialLost=()=>void 0;onSound=()=>void 0;skill=new Zx(Gx(),Kx);payLevel(){return Rx(this.skill.save.total)}onSkill=()=>void 0;onPop=()=>void 0;turnView=!1;yaw=Math.PI/2;yawSpeed=0;chaseCar=null;get viewHeading(){return this.yaw}slowT=0;skillDown=!1;touchSlide=!1;skids=[];skidNext=0;skidFrom=null;onRunEnd=()=>void 0;party=null;find=null;onFind=()=>void 0;onCare=()=>void 0;findStage=`search`;findCar=null;findT=0;findRing=null;findDrop=null;findSlow=!1;findFrom=null;onPartyEnd=()=>void 0;onOffer=null;declined=new Set;triedAt=null;flash=!1;slowSaid=!1;moved=!1;events=[];emit(e){for(let t of this.events)t(e)}finedIn=null;run={done:0,score:0,seconds:0,over:!1,of:3};course={start:{lon:0,lat:0},legs:[]};set=null;firstTries=0;xmas=null;waitOn=null;load=null;trotT=0;trees=[];treeMeshes=[];treesIn=null;from=null;lastFrom=null;offerT=0;openPlay(){this.party=null,this.bell=null,this.comeDown(),this.declined.clear(),this.slowSaid=!1,this.moved=!1,this.run={done:0,score:0,seconds:0,over:!0,of:3},this.set=null,this.xmas=null,this.waitOn=null,this.from=null,this.lastFrom=null,this.offerT=0,this.job&&this.endJob(!1,`dropped`);for(let e of this.pickups.splice(0))this.scene.remove(e.mesh);this.stopFind(`dropped`)}newRun(e=null,t=null){this.party=null,this.bell=null,this.comeDown(),this.declined.clear(),this.slowSaid=!1,this.moved=!1,this.lastFrom=null,this.set=e&&e.legs.length>=1&&e.legs.length<=bC.length?e:null,this.xmas=this.set?.legs.some(e=>e.gift)?{where:t?.where??``}:null,this.waitOn=null;let n=this.set?.legs[0];if(this.xmas&&n?.gift===`tree`){let[e,t]=this.local({at:n.from}),r=n=>Math.hypot(n.x-e,n.y-t),i=e=>!e.gone&&e.hp>0&&r(e)<8,a=this.cars.filter(e=>e.driver===`none`&&!YS(e.kind)&&i(e)).sort((e,t)=>r(e)-r(t));this.waitOn=this.car&&i(this.car)?this.car:a[0]??null,this.waitOn&&this.xmas&&(this.xmas.onCar=!0)}this.run={done:0,score:0,seconds:0,over:!1,of:this.set?.legs.length??3},this.firstTries=0;let[r,i]=this.pos();this.course={start:this.set?.start??this.world.proj.toLngLat(r,i),legs:[]},this.from=null,this.job&&this.endJob(!1,`dropped`);for(let e of this.pickups.splice(0))this.scene.remove(e.mesh);this.stopFind(`dropped`)}startParty(e){this.openPlay(),this.party=e}endParty(){if(this.party){this.party=null,this.job?.party&&this.endJob(!1);for(let e of this.pickups.splice(0))this.scene.remove(e.mesh)}}answerBell(e){this.openPlay(),this.bell={lat:e.lat,lon:e.lon},this.routeT=0}bellColour(){return this.waiting?.colour??$l.home}waitAt(e,t=[],n=$l.home){let r=this.waiting;if(r&&e&&r.at.lat===e.lat&&r.at.lon===e.lon&&r.people.length===t.length&&r.colour===n||(r&&(this.scene.remove(r.group),this.waiting=null),!e||!t.length))return;let i=new L,a=wC(n);i.add(a);let o=t.map(e=>{let t=gs(e);return i.add(t),t});this.scene.add(i),this.waiting={at:{lat:e.lat,lon:e.lon},group:i,ring:a,people:o,colour:n}}constructor(e,t){this.canvas=e,this.small=t,this.renderer=new Si({canvas:e,antialias:!0,powerPreference:`high-performance`}),this.fullRatio=this.ratio=Math.min(devicePixelRatio||1,t?1.5:2),this.renderer.setPixelRatio(this.ratio),this.renderer.outputColorSpace=me,this.renderer.toneMapping=7;let n=(new URLSearchParams(location.search).get(`try`)??``).split(`,`);this.noSmoke=n.includes(`nosmoke`),n.includes(`fullres`)&&(this.adaptive=!1),this.renderer.shadowMap.enabled=!n.includes(`noshadow`),this.renderer.shadowMap.type=+!n.includes(`hard`),this.scene.background=new z(`#d8d2c2`),Za(this.routeLine.material),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048),this.sun.shadow.radius=2,this.sun.shadow.bias=-4e-4,this.sun.shadow.normalBias=.25,this.scene.add(new re(`#ffffff`,`#c9c0b0`,1.3),this.sun,this.sun.target,this.me.mesh,this.crowd.group,this.routeLine,this.mineRing,this.ghost),this.ghost.renderOrder=20,this.ghost.visible=!1,this.mineRing.rotation.x=-Math.PI/2,this.mineRing.visible=!1,this.visitMesh.visible=!1,this.scene.add(this.visitMesh),this.startMesh.visible=!1,this.scene.add(this.startMesh),this.routeLine.visible=!1,this.camera.up.set(0,0,-1);let r=new le(.6,8,6);for(let e=0;e<48;e++){let e=new q(r,new Le({color:`#3a3a3a`,transparent:!0,opacity:0,depthWrite:!1}));e.visible=!1,this.scene.add(e),this.smoke.push({mesh:e,life:0})}let i=new Ie(1,.32);for(let e=0;e<ZS;e++){let e=new q(i,new Le({color:`#1d1d1f`,transparent:!0,opacity:0,depthWrite:!1}));e.rotation.order=`YXZ`,e.rotation.x=-Math.PI/2,e.renderOrder=2,e.visible=!1,this.scene.add(e),this.skids.push({mesh:e,life:0})}new ResizeObserver(()=>this.resize()).observe(e.parentElement??e),this.resize()}get texturePx(){let e=this.renderer.getContext();return Math.min(this.small?2048:4096,e.getParameter(e.MAX_TEXTURE_SIZE))}resize(){let e=this.canvas.parentElement??this.canvas,t=Math.max(1,e.clientWidth),n=Math.max(1,e.clientHeight);this.renderer.setSize(t,n,!1),this.camera.aspect=t/n,this.camera.updateProjectionMatrix()}tune(e){let t=this.pace;if(!this.adaptive||!this.render||t.useless>=2||e<=0)return;if(e>.25||this.loading){t.t=t.n=0;return}if(t.sinceRaise+=e,t.hold>0){t.hold-=e;return}if(t.t+=e,t.n++,t.t<1.5)return;let n=t.n/t.t;t.t=t.n=0;let r=Math.max(.75,this.fullRatio*.5);t.before&&(n<t.before*1.08?t.useless++:t.useless=0,t.before=0,t.useless>=2)?this.setRatio(this.fullRatio):n<48&&this.ratio>r+.001?(t.sinceRaise<8&&(t.wait=Math.min(240,t.wait*2)),t.before=n,t.calm=0,this.setRatio(Math.max(r,this.ratio*.85))):n>=57&&this.ratio<this.fullRatio-.001?(t.calm+=1.5,t.calm>=t.wait&&(t.calm=0,t.sinceRaise=0,this.setRatio(Math.min(this.fullRatio,this.ratio/.85)))):t.calm=0}setRatio(e){this.ratio=e,this.renderer.setPixelRatio(e),this.pace.hold=.5}drawn(){let{triangles:e,calls:t}=this.renderer.info.render;return{width:this.canvas.width,height:this.canvas.height,ratio:this.ratio,fullRatio:this.fullRatio,triangles:e,calls:t}}async start(e){let t=await ab.load(Vy(e),this.texturePx),[n,r]=t.proj.toLocal(e.lon,e.lat),i=t.roads.nearest(n,r,500,`traffic`)??t.roads.nearest(n,r,900,`drive`),a=i?{line:i.line,s:i.s,dir:AS(t.roads,i.line,i.s)}:t.roads.randomPlace(`drive`,0,0,0,2e3);if(!a)throw t.dispose(),Error(`no roads here`);this.loadVersion++,this.loading=!1,this.clear(),this.clearSkids(),this.world=t,this.scene.add(t.model.group);let o=this.parkedBeside(a),s=this.addCar(`sedan`,o.car[0],o.car[1],o.th);s.driver=`none`,this.startCar=s;let[c,l]=o.me;this.me.x=c,this.me.y=l,this.me.hp=100,this.me.vx=this.me.vy=0,this.car=null,this.sinking=null,this.heat=0,this.cam={x:c,y:l,h:LS},this.descent=4.3,this.descentFrom=0,this.rising=!1,this.parkCars(null),this.pace.hold=5.8,this.onSquare(`ready`)}get landed(){return this.descent<=0&&!this.rising}clear(){this.startCar=null,this.camLock=null,this.puppets.clear(),this.puppetPeople.clear();for(let e of this.puppetRings)e.visible=!1;this.wayShown=-1,this.world&&(this.scene.remove(this.world.model.group),this.world.dispose());for(let e of this.cars.splice(0))this.scene.remove(e.mesh);this.people.splice(0),this.crowd.clear();for(let e of this.pickups.splice(0))this.scene.remove(e.mesh);this.job&&this.scene.remove(this.job.to.mesh),this.job=null,this.party=null,this.stopFind(`dropped`),this.routeLine.visible=!1,this.routePts=null,this.routeT=0,this.mine=null,this.blowT=0,this.blown=null,this.frozen=0,this.caughtT=0,this.copT=0,this.spawnT=0,this.noWay=0,this.retryAt=0,this.offenceAt=0,this.dry=[0,0];for(let e of this.smoke)e.life=0,e.mesh.visible=!1}swap(e){this.keepDoor(),this.clearSkids();let t=this.world,n=n=>{let r=t.proj.toLngLat(n.x,n.y);[n.x,n.y]=e.proj.toLocal(r.lon,r.lat)},[r,i]=this.pos(),a=e=>Math.hypot(e.x-r,e.y-i)<330;for(let e of this.cars)e!==this.car&&!a(e)&&this.dropCar(e);this.sweep();for(let e=this.people.length-1;e>=0;e--)a(this.people[e])||this.dropPerson(e);for(let e of[this.me,this.cam,...this.cars,...this.people])n(e);let o=([n,r])=>{let i=t.proj.toLngLat(n,r);return e.proj.toLocal(i.lon,i.lat)};this.dry=o(this.dry),this.sinking&&(this.sinking.shore=o(this.sinking.shore));for(let e of this.smoke)e.life=0,e.mesh.visible=!1;this.scene.remove(t.model.group),this.scene.add(e.model.group),this.world=e,this.putTrees(e),t.dispose();for(let e of this.cars)e.lastStop=-1,e.rail=null,e.path&&=this.attach(e.x,e.y,e.th,YS(e.kind)??`drive`),e.ahead=e.path?[e.path.line]:[];for(let e of this.people)e.path=this.attach(e.x,e.y,e.th,`walk`);this.parkCars(this.pos()),this.routeT=0,this.routePts=null,this.pace.hold=2}maybeLoadNext(){if(this.loading||this.clock<this.retryAt)return;let[e,t]=this.pos(),n=this.world.needsRecentre(e,t);if(!n)return;this.loading=!0,this.nextAt=n;let r=this.loadVersion;this.onSquare(`loading`),ab.load(n,this.texturePx).then(e=>{r===this.loadVersion?(this.swap(e),this.onSquare(`ready`)):e.dispose()}).catch(e=>{r===this.loadVersion&&(console.warn(`next square failed`,e),this.retryAt=this.clock+6,this.onSquare(`ready`))}).finally(()=>{r===this.loadVersion&&(this.loading=!1),this.nextAt=null})}attach(e,t,n,r,i=!1){let a=r===`tram`||r===`train`?this.world.roads.nearestAlong(e,t,60,r,Math.cos(n),Math.sin(n)):i&&this.world.roads.nearest(e,t,30,r,!1,!0)||this.world.roads.nearest(e,t,60,r);if(!a)return null;let o={line:a.line,s:a.s,dir:1},[s,c]=this.world.roads.heading(o);return s*Math.cos(n)+c*Math.sin(n)<0&&(o.dir=-1),o}place(e,t,n,r,i={}){let a={...i.top?{top:i.top}:{},...i.acc?{acc:i.acc}:{},...i.len?{len:i.len}:{}},o=new Fl(e,i.colour,i.top||i.acc||i.len?a:void 0,i.look??``);return i.dent&&(o.dent=i.dent),o.x=t,o.y=n,o.th=r,this.cars.push(o),this.scene.add(o.mesh),o}remove(e){this.car===e&&(this.me.x=e.x,this.me.y=e.y,this.me.vx=0,this.me.vy=0,this.car=null),e.driver=`none`,this.dropCar(e)}seat(e){this.car&&this.car!==e&&(this.car.driver=`none`,this.car.controls.throttle=0,this.car.controls.steer=0,this.car.controls.handbrake=!1),e.driver=`player`,this.car=e}ring(e,t,n){let r=this.world.model.group,i=wC(e);return i.position.set(t,this.world.groundY(t,n)+nb((e,t)=>this.world.groundY(e,t),t,n,5),-n),r.add(i),{remove:()=>void r.remove(i)}}addCar(e,t,n,r,i,a=``){let o=new Fl(e,i||void 0,void 0,a);return o.x=t,o.y=n,o.th=r,this.cars.push(o),this.scene.add(o.mesh),o}ford(e,t){if(e.speed>4){let n=Math.exp(-3.2*t);e.vx*=n,e.vy*=n}this.sprayT-=t,this.sprayT<=0&&(this.sprayT=.07,this.cloud(e.x+(Math.random()-.5)*2,e.y+(Math.random()-.5)*2,.5,`#bfe0f2`))}sink(e){let t=this.sinking,n=t.car;t.t+=e;let r=Math.exp(-2.5*e);if(n.vx*=r,n.vy*=r,n.sink=Math.min(2.6,t.t*t.t*1.8),this.sprayT-=e,t.t<.8&&this.sprayT<=0&&(this.sprayT=.05,this.cloud(n.x+(Math.random()-.5)*4,n.y+(Math.random()-.5)*4,.4+Math.random(),aC([`#bfe0f2`,`#e6f3fa`,`#9ccbe6`]))),!(t.t<1.3&&this.car===n)){if(this.sinking=null,n.sink=0,this.car===n){n.driver=`none`,n.controls.throttle=0,this.car=null;let[e,r]=t.shore,i=e-n.x,a=r-n.y,o=Math.hypot(i,a)||1,s=[e+i/o*1.5,r+a/o*1.5],[c,l]=this.world.inWater(s[0],s[1])?[e,r]:s;this.me.x=c,this.me.y=l,this.me.vx=0,this.me.vy=0,this.frozen=.5,this.onToast(H.carSank,`bad`)}this.dropCar(n)}}dropCar(e){e.gone=!0,this.scene.remove(e.mesh)}sweep(){for(let e=this.cars.length-1;e>=0;e--)this.cars[e].gone&&this.cars.splice(e,1)}carNear(e,t,n){return this.cars.some(r=>!r.gone&&Math.hypot(r.x-e,r.y-t)<n)}parkCars(e){let t=this.world;for(let n=0;n<210&&this.cars.filter(e=>e.driver===`none`).length<VS;n++){let n=t.roads.randomPlace(`drive`,0,0,0,5e3);if(!n)return;let r=t.roads.lines[n.line];if(r.kind===`motorway`||r.kind===`primary`)continue;let[i,a]=t.roads.lanePoint(n,r.w/2+1);if(e&&Math.hypot(i-e[0],a-e[1])<330)continue;let[o,s]=t.roads.heading(n);if(!t.free(i,a,1.3)||!t.free(i+o*1.6,a+s*1.6,1.2)||!t.free(i-o*1.6,a-s*1.6,1.2)||this.carNear(i,a,7))continue;let c=Math.random(),l=c<.6?`sedan`:c<.8?`sport`:`van`,u=this.regional(l,!0);this.addCar(l,i,a,Math.atan2(s,o),u.colour,u.look)}}carMix=null;regional(e,t){if(!xl()||e!==`sedan`&&e!==`van`)return{look:``};let n=this.world;if(this.carMix?.[0]!==n){let e=n.proj.toLngLat(0,0);this.carMix=[n,Ul(e.lat,e.lon)]}let r=Gl(e,this.carMix[1],Math.random,t);return{look:r.look,...r.colour?{colour:r.colour}:{}}}spawnTraffic(e,t,n){let r=this.world,[i,a]=this.pos(),o=r.roads.randomPlace(YS(e)??`traffic`,i,a,t,n);if(!o)return null;let s=r.roads.lines[o.line];if(s.oneway&&(o.dir=s.oneway),e===`tram`&&(o.dir=r.roads.railWay(o.line,o.s)||o.dir),e===`bus`&&(s.kind===`minor`||s.kind===`motorway`)||s.funicular&&this.cars.some(e=>!e.gone&&e.kind===`train`&&r.roads.lines[e.rail?.p.line??e.path?.line??-1]?.piece===s.piece))return null;let[c,l]=r.roads.lanePoint(o,this.lane(o,e));if(this.carNear(c,l,e===`bus`||YS(e)?30:12)||!r.free(c,l,1.2))return null;let[u,d]=r.roads.heading(o),f=s.funicular?{look:`funicular`}:this.regional(e,!1),p=this.addCar(e,c,l,Math.atan2(d,u),f.colour,f.look);p.driver=e===`police`?`cop`:`ai`,p.path=o;let m=s.funicular?p.spec.top*.8:e===`train`?14:e===`tram`||e===`bus`?6:Au[s.kind]*.7;return p.vx=u*m,p.vy=d*m,p}lane(e,t){return YS(t)?0:Yu(this.world.roads.lines[e.line],e.dir)*(this.world.leftHand?-1:1)}chasing(e){return e.driver===`cop`&&this.heat>0&&this.frozen<=0}drive(e,t){let n=this.world,r=n.roads,[i,a]=this.pos(),o=this.chasing(e),s=o&&this.soft,c=Math.hypot(i-e.x,a-e.y),l,u,d,f=e.forward,p=YS(e.kind)??`drive`,m=p!==`drive`||e.kind===`bus`;if(o&&c<110&&e.under===this.under&&!n.solids.blocked(e.x,e.y,i,a)){let[t,n]=this.vel(),r=Math.min(1,c/30);l=i+t*r,u=a+n*r,d=s?c>40?33:iC(this.speed()+(c-GS)*.5,0,33):c<14?12+this.speed():33,e.path=this.attach(e.x,e.y,e.th,`drive`,e.under)??e.path}else{if(e.path||(e.path=this.attach(e.x,e.y,e.th,p,e.under),e.ahead=e.path?[e.path.line]:[]),!e.path){if(p!==`drive`&&c>this.viewR){this.dropCar(e);return}e.controls.throttle=0;return}let s=e.path,h=Math.cos(e.th),g=Math.sin(e.th),_=o?(t,n)=>{let o=Math.hypot(i-e.x,a-e.y)||1,s=t=>{let[n,s]=r.heading(t);return(n*(i-e.x)+s*(a-e.y))/o},c=t.reduce((e,t)=>s(t)>s(e)?t:e);return!n||s(c)>s(n)+.3?c:null}:(e,t)=>{if(p!==`drive`){let n=e=>p!==`tram`||r.railMay(e);if(t&&n(t)&&Math.random()>.08)return null;let[i,a]=r.heading(s),o=e=>r.heading(e)[0]*i+r.heading(e)[1]*a,c=e.filter(e=>o(e)>(t?.7:Lu)),l=c.filter(n),u=l.length||t?l:c;return u.length?u.reduce((e,t)=>o(t)>o(e)?t:e):null}let n=e.filter(e=>{let[t,n]=r.heading(e);return t*h+n*g>-.7}),i=e=>Xu(r.lines[e.line],e.dir);if(t&&!i(t)){let e=n.filter(e=>i(e)&&r.lines[e.line].traffic);if(e.length)return aC(e)}if(t&&Math.random()>(m?.08:.25))return null;let a=n.filter(i),o=a.filter(e=>r.lines[e.line].traffic),c=e.filter(i),l=o.length?o:t?[]:a.length?a:c.length?c:n.length?n:e;return l.length?aC(l):null},v=(p===`drive`?0:e.spec.len*.5)+7+Math.abs(f)*.55;[l,u]=r.lanePoint(s,this.lane(s,e.kind));for(let t=0;t<30&&Math.hypot(l-e.x,u-e.y)<v;t++)r.advance(s,2,p,_),[l,u]=r.lanePoint(s,this.lane(s,e.kind)),p!==`drive`&&e.ahead[e.ahead.length-1]!==s.line&&(e.ahead.push(s.line),e.ahead.length>32&&e.ahead.shift());if(p===`drive`&&e.driver===`ai`&&!Xu(r.lines[s.line],s.dir)&&c>this.viewR){this.dropCar(e);return}if(p!==`drive`&&(l-e.x)*h+(u-e.y)*g<-2){let t=e.kind===`tram`&&this.onRightTrack(e)?r.nearestAlong(e.x,e.y,8,`tram`,h,g):null,n=t&&r.otherTrack(t.line,t.s);if(t&&c>this.viewR){this.dropCar(e);return}n&&([e.x,e.y]=r.point(n.line,n.s),e.path=n,e.rail=null),e.th=XS(e.th+Math.PI),e.vx=0,e.vy=0,e.dwell=e.look===`funicular`?JS:2.5,e.ahead=[n?n.line:s.line]}let y=Au[r.lines[s.line].kind]??8;if(d=o?Math.min(31,y*2.3):e.look===`funicular`?e.spec.top:e.kind===`train`?19:m?Math.min(y,11):y,m){if(e.dwell>0)e.dwell-=t,d=0;else{let t=n.stops;for(let n=0;n<t.length;n++){let r=t[n];if(!(r.kind!==e.kind||n===e.lastStop||Math.abs(r.x-e.x)>11||Math.abs(r.y-e.y)>11)){e.dwell=3.5,e.lastStop=n;break}}}}}this.pilot(e,l,u,d,!o||s,o&&!s,t)}onRightTrack(e){let t=this.world.roads,n=Math.cos(e.th),r=Math.sin(e.th),i=t.nearestAlong(e.x,e.y,8,`tram`,n,r),a=i?t.railWay(i.line,i.s):0;if(!i||!a)return!1;let[o,s]=t.heading({line:i.line,s:i.s,dir:a});return o*n+s*r>0}onRails(e,t){let n=this.world.roads,r=e.kind,i=e.spec.len*.35,a=Math.cos(e.th),o=Math.sin(e.th),s=e.vx*a+e.vy*o,c=e.rail;if(c){let[t,n]=c.trail[c.trail.length-1];(c.world!==this.world||(t-e.x)*a+(n-e.y)*o<0||Math.hypot(t-e.x,n-e.y)>i+6)&&(c=null)}if(!c){let t=n.nearestAlong(e.x,e.y,8,r,a,o);if(!t){let[t,n]=this.pos();Math.hypot(e.x-t,e.y-n)>this.viewR&&this.dropCar(e),e.rail=null;return}let[s,l]=n.heading({line:t.line,s:t.s,dir:1}),u={line:t.line,s:t.s,dir:s*a+l*o>=0?1:-1},d=this.alongRails(u,i,r,e.path?n.point(e.path.line,e.path.s):null,e.ahead),f={...d,dir:d.dir>0?-1:1},p=[];for(let e=0;e<i*3+2;e++)p.unshift(n.point(f.line,f.s)),f=this.alongRails(f,1,r,null);c={p:d,world:this.world,trail:p}}e.rail=c;let l=e.ahead.lastIndexOf(c.p.line);l>0&&e.ahead.splice(0,l);let u=e.path?n.point(e.path.line,e.path.s):null;s>0&&(c.p=this.alongRails(c.p,s*t,r,u,e.ahead));let d=n.point(c.p.line,c.p.s),f=c.trail[c.trail.length-1];Math.hypot(d[0]-f[0],d[1]-f[1])>.3&&c.trail.push(d);let p=i*2,m=c.trail[0];for(let e=c.trail.length-1;e>0;e--){let[t,n]=c.trail[e],[r,i]=c.trail[e-1],a=Math.hypot(t-r,n-i);if(a>=p){m=[t+(r-t)*p/a,n+(i-n)*p/a],e>2&&c.trail.splice(0,e-2);break}p-=a}let h=Math.atan2(d[1]-m[1],d[0]-m[0]);if(Math.hypot(d[0]-m[0],d[1]-m[1])<1)return;e.th=h,e.x=(d[0]+m[0])/2,e.y=(d[1]+m[1])/2;let g=Math.max(0,s);e.vx=Math.cos(h)*g,e.vy=Math.sin(h)*g}alongRails(e,t,n,r,i=[]){let a=this.world.roads,o={...e},s=t;for(let e=0;e<400&&s>.001;e++){let[e,t]=a.point(o.line,o.s),[c,l]=a.heading(o),u=o.line,d=o.dir,f=n=>{let[i,o]=a.heading(n);if(!r)return i*c+o*l;let s=r[0]-e,u=r[1]-t;return(i*s+o*u)/(Math.hypot(s,u)||1)};if(a.advance(o,Math.min(1,s),n,(e,t)=>{let n=e=>a.heading(e)[0]*c+a.heading(e)[1]*l>(t?.7:Lu),r=e.filter(e=>i.includes(e.line)&&e.line!==o.line&&n(e));if(r.length)return r.reduce((e,t)=>f(t)>f(e)?t:e);if(t){let r=e.filter(n);if(i.length||!r.length)return null;let a=r.reduce((e,t)=>f(t)>f(e)?t:e);return f(a)>f(t)?a:null}let s=e.filter(n);return s.length?s.reduce((e,t)=>f(t)>f(e)?t:e):null}),o.line===u&&o.dir!==d){o.dir=d;break}let[p,m]=a.point(o.line,o.s);s-=Math.max(.01,Math.hypot(p-e,m-t))}return o}apart(e,t,n){let r=YS(e.kind)?e:YS(t.kind)?t:null,i=r===e?t:e;if(!r||YS(i.kind))return!1;let[a,o]=n??[i.x,i.y];return this.passesAt(a,o,`drive`)}passesAt(e,t,n){let r=`${n}${Math.round(e)},${Math.round(t)}`,i=this.bridged.get(r);return i===void 0&&(i=this.world.roads.crossesApart(e,t,n),this.bridged.set(r,i)),i}pilot(e,t,n,r,i,a,o){let s=e.forward,c=XS(Math.atan2(n-e.y,t-e.x)-e.th),l=r*(1-Math.min(.72,Math.abs(c)*.9)),u=!1;if(i&&e.pushy<=0){let t=Math.cos(e.th),n=Math.sin(e.th),r=e.kind===`train`&&e.look!==`funicular`,i=r?30+Math.max(0,s)*4:9+Math.max(0,s)*1.3,a=(a,o,s,c)=>{let d=a-e.x,f=o-e.y,p=d*t+f*n;if(p<=0||p>i+s||Math.abs(d*n-f*t)>c)return;let m=p-s-e.a-e.r,h=r?Math.max(0,m-8)*.3:Math.max(0,m-2.5)*1.1;h<l&&(l=h,u=h<1)},o=r,c=e.kind===`tram`||e.look===`funicular`?e.spec.wid/2+1:1.5;for(let r of this.cars){if(r===e||r.gone||o&&r.kind!==`train`||Math.abs(r.x-e.x)>=110||Math.abs(r.y-e.y)>=110)continue;let i=Math.max(0,(r.x-e.x)*t+(r.y-e.y)*n);(YS(e.kind)||YS(r.kind))&&this.apart(e,r,YS(r.kind)?[e.x+t*i,e.y+n*i]:[r.x,r.y])||a(r.x,r.y,r.a+r.r,c)}if(!o){let t=t=>!!YS(e.kind)&&Math.abs(t.x-e.x)<60&&Math.abs(t.y-e.y)<60&&this.passesAt(t.x,t.y,`walk`);for(let e of this.people)e.state!==`down`&&!t(e)&&a(e.x,e.y,.4,1.4);!this.car&&e!==this.car&&!t(this.me)&&a(this.me.x,this.me.y,.4,1.4)}}if(e.pushy=Math.max(0,e.pushy-o),e.backing>0)e.backing-=o,e.controls.throttle=-1,e.controls.steer=iC(-c*2,-1,1);else if(e.controls.steer=iC(c*2.2,-1,1),e.controls.throttle=iC((l-s)*.6,-1,1),l<.3&&s<.3&&(e.controls.throttle=s>.05?-1:0),e.speed<.5&&(l>1||u)){e.stuck+=o;let t=()=>this.cars.some(t=>{if(t===e||t.gone||!YS(t.kind)||Math.cos(t.th-e.th)>-.5)return!1;let n=t.rail?.p.line;if(n===void 0||!e.rail||n!==e.rail.p.line&&!e.ahead.includes(n))return!1;let r=(t.x-e.x)*Math.cos(e.th)+(t.y-e.y)*Math.sin(e.th);return r>0&&r<(e.spec.len+t.spec.len)*.7}),n=!!e.path&&e.stuck>2.5&&(e.kind===`train`&&e.look!==`funicular`||e.kind===`tram`&&!this.onRightTrack(e)&&t()||e.look===`funicular`&&t()),r=n?this.attach(e.x,e.y,XS(e.th+Math.PI),YS(e.kind)??`train`):null;if(r||n&&e.kind===`train`){e.th=XS(e.th+Math.PI),r&&(e.path=r),e.ahead=e.path?[e.path.line]:[],e.dwell=1,e.stuck=0;return}u&&e.stuck>5?(e.pushy=3,e.stuck=0):!u&&!YS(e.kind)&&e.stuck>(a?.8:2.2)&&(e.backing=1.1,e.stuck=0)}else e.stuck=0}spawnPerson(){let e=this.world,[t,n]=this.pos(),r=e.roads.randomPlace(`walk`,t,n,this.viewR+6,this.viewR+110);if(!r)return;let i=e.roads.lines[r.line];if(i.kind===`primary`&&Math.random()<.6)return;let a=i.kind===`path`?0:i.w/2+1.4,[o,s]=e.roads.lanePoint(r,a);if(!e.free(o,s,.4))return;let c=this.crowd.add(To(void 0,this.winter()));c<0||this.people.push({x:o,y:s,th:0,vx:0,vy:0,state:`walk`,t:0,path:r,side:a,pace:1.2+Math.random()*.8,fig:c,pose:{phase:Math.random()*6,swing:0}})}dropPerson(e){this.crowd.remove(this.people[e].fig),this.people.splice(e,1)}stepPeople(e){let t=this.world,n=t.roads,[r,i]=this.pos();for(let a=this.people.length-1;a>=0;a--){let o=this.people[a];if(Math.hypot(o.x-r,o.y-i)>this.viewR+160||Math.abs(o.x)>t.half-5||Math.abs(o.y)>t.half-5)this.dropPerson(a);else{if(o.state===`down`)o.t-=e,o.x+=o.vx*e,o.y+=o.vy*e,o.vx*=Math.exp(-4*e),o.vy*=Math.exp(-4*e),o.t<=0&&(o.state=`flee`,o.t=3,o.vx=0,o.vy=0,o.path=this.attach(o.x,o.y,o.th,`walk`));else{if(o.state===`walk`)for(let e of this.cars){if(e.gone||e.speed<6)continue;let t=o.x-e.x,n=o.y-e.y;if(Math.hypot(t,n)>11||t*e.vx+n*e.vy<0)continue;let r=Math.sign(t*e.vy-n*e.vx)||1;o.state=`flee`,o.t=1.2,o.vx=e.vy/e.speed*r,o.vy=-e.vx/e.speed*r;break}let t=o.pace,r=0,i=0;if(o.state===`flee`&&o.t>0&&(o.vx||o.vy))o.t-=e,r=o.vx,i=o.vy,t=5,o.t<=0&&(o.state=`walk`,o.vx=0,o.vy=0);else if(o.path){o.state===`flee`&&(o.t-=e,t=4.5,o.t<=0&&(o.state=`walk`));let[a,s]=n.lanePoint(o.path,o.side);if(Math.hypot(a-o.x,s-o.y)<1.6){n.advance(o.path,2.5,`walk`,(e,t)=>t&&Math.random()>.3?null:aC(e));let e=n.lines[o.path.line];o.side=e.kind===`path`?0:e.w/2+1.4,[a,s]=n.lanePoint(o.path,o.side)}r=a-o.x,i=s-o.y}else o.path=this.attach(o.x,o.y,o.th,`walk`);let a=Math.hypot(r,i);a>.01?(o.x+=r/a*t*e,o.y+=i/a*t*e,o.th=Math.atan2(i,r),ls(o.pose,t*e,t)):ls(o.pose,0,0)}t.solids.push(o,.35),t.water.at(o.x,o.y)&&!n.onRoad(o.x,o.y)?this.dropPerson(a):this.crowd.place(o.fig,o.x,t.groundY(o.x,o.y),-o.y,o.th,o.pose,o.state===`down`)}}}bumps(){for(let e of this.cars){if(e.gone||e.under)continue;let t=Math.cos(e.th),n=Math.sin(e.th),r=e.a+e.r+.5,i=(i,a)=>{if(Math.abs(i.x-e.x)>r||Math.abs(i.y-e.y)>r)return null;for(let r of e.offs){let o=i.x-(e.x+t*e.a*r),s=i.y-(e.y+n*e.a*r),c=Math.hypot(o,s);if(c<e.r+a&&c>1e-6){let t=e.r+a-c;return i.x+=o/c*t,i.y+=s/c*t,[o/c,s/c]}}return null},a=t=>!!YS(e.kind)&&Math.abs(t.x-e.x)<=r&&Math.abs(t.y-e.y)<=r&&this.passesAt(t.x,t.y,`walk`);for(let t of this.people){if(a(t))continue;let n=i(t,.35);n&&t.state!==`down`&&e.vx*n[0]+e.vy*n[1]>3.5&&(t.state=`down`,t.t=4.5,t.vx=e.vx*.7,t.vy=e.vy*.7,e===this.car&&this.offence(1,H.knockedOver))}if(!this.car&&this.frozen<=0&&!a(this.me)){let t=i(this.me,.4);if(t){let n=e.vx*t[0]+e.vy*t[1];n>4&&(this.me.hp-=(n-3)*5,this.me.vx=e.vx*.8,this.me.vy=e.vy*.8)}}}}get under(){return!!this.car?.under}pos(){return this.car?[this.car.x,this.car.y]:[this.me.x,this.me.y]}vel(){return this.car?[this.car.vx,this.car.vy]:[this.me.vx,this.me.vy]}speed(){let[e,t]=this.vel();return Math.hypot(e,t)}carInReach(){let e=null,t=1/0;for(let n of this.cars){if(n.gone||YS(n.kind)||n.under)continue;let r=Math.hypot(n.x-this.me.x,n.y-this.me.y)-n.a-n.r;r<2.2&&r<t&&n.speed<9&&(t=r,e=n)}return e}action(){if(this.insideS>0||this.frozen>0)return;for(let e of this.actions)if(e())return;let e=this.world;if(this.car){let t=this.car;if(t.speed>4){this.onToast(H.slowDown,`info`);return}if(t.under){this.onToast(H.noRoom,`info`);return}let n=Math.cos(t.th),r=Math.sin(t.th),i=t.r+.9,a=[[-r*i,n*i],[r*i,-n*i],[-n*(t.a+i),-r*(t.a+i)],[n*(t.a+i),r*(t.a+i)]].find(([n,r])=>e.free(t.x+n,t.y+r,.4));if(!a){this.onToast(H.noRoom,`info`);return}this.me.x=t.x+a[0],this.me.y=t.y+a[1],this.me.vx=0,this.me.vy=0,t.driver=`none`,t.controls.throttle=0,t.controls.steer=0,t.controls.handbrake=!1,this.car=null;return}let t=this.carInReach();if(!t)this.rideSubway();else{if(t.driver!==`none`){let e=this.crowd.add(t.driver===`cop`?Do():To(void 0,this.winter())),n=t.r+1;e>=0&&this.people.push({x:t.x+Math.sin(t.th)*n,y:t.y-Math.cos(t.th)*n,th:t.th,vx:0,vy:0,state:`flee`,t:6,path:this.attach(t.x,t.y,t.th+Math.PI,`walk`),side:3,pace:1.6,fig:e,pose:{phase:0,swing:0}}),this.offence(t.driver===`cop`?2:1,t.driver===`cop`?H.tookPolice:t.kind===`bus`?H.tookBus:H.tookCar)}t.driver=`player`,t.path=null,this.car=t,this.mine=t}}subwayHere(){return-1}rideSubway(){let e=this.world;if(this.subwayHere()<0)return;let t=this.goal(),[n,r]=t?this.local(t):[NaN,NaN],i=-1,a=1/0;if(e.stops.forEach((e,o)=>{if(e.kind!==`subway`||Math.hypot(e.x-this.me.x,e.y-this.me.y)<200)return;let s=t?Math.hypot(e.x-n,e.y-r):Math.random();s<a&&(a=s,i=o)}),i<0){this.onToast(H.noOtherStation,`info`);return}let o=e.stops[i];if(t&&a>Math.hypot(this.me.x-n,this.me.y-r)){this.onToast(H.noCloserStation,`info`);return}let s=[[0,0],[3,0],[-3,0],[0,3],[0,-3]],c=s.find(([t,n])=>e.free(o.x+t,o.y+n,.4))??s[0];this.me.x=o.x+c[0],this.me.y=o.y+c[1],this.me.vx=0,this.me.vy=0,this.frozen=1.3,this.cam.x=this.me.x,this.cam.y=this.me.y,this.onRide(o.name?H.subwayTo(o.name):H.subway),this.onSound(`subway`)}reset(){this.frozen>0||this.toRoad(0,60)}moveStart(e){if(!this.world||this.car)return;let t=this.parkedBeside(e),n=this.startCar;n&&!n.gone&&n.driver===`none`&&Object.assign(n,{x:t.car[0],y:t.car[1],th:t.th,vx:0,vy:0});let[r,i]=t.me;this.me.x=r,this.me.y=i,this.me.vx=this.me.vy=0,this.cam={...this.cam,x:r,y:i}}parkedBeside(e){let t=this.world,n=(e,n,r)=>t.free(e,n,r),r=oS(t.roads,n,e),[i,a]=t.roads.heading(r.place);return{car:t.roads.lanePoint(r.place,r.side),th:Math.atan2(a,i),me:sS(t.roads,n,r.place,r.side)}}toRoad(e,t){let n=this.world,[r,i]=this.pos();this.car&&=(this.car.driver=`none`,this.car.controls.throttle=0,null);let a=(e>0?n.roads.randomPlace(`drive`,r,i,e,t):null)??this.attach(r,i,0,`drive`)??n.roads.randomPlace(`drive`,r,i,0,3e3);if(!a)return null;let[o,s]=n.roads.lanePoint(a,n.roads.lines[a.line].w/2+1.5);return this.me.x=o,this.me.y=s,this.me.vx=0,this.me.vy=0,a}walk(e,t){let n=this.me,r=this.world,i=Math.hypot(e.moveX,e.moveY),a=n.x,o=n.y;n.x+=(e.moveX*HS+n.vx)*t,n.y+=(e.moveY*HS+n.vy)*t;for(let e of this.people){if(e.state===`down`)continue;let t=n.x-e.x,r=n.y-e.y,i=Math.hypot(t,r),a=.75-i;a<=0||i<1e-6||(n.x+=t/i*a*.75,n.y+=r/i*a*.75,e.x-=t/i*a*.25,e.y-=r/i*a*.25)}r.inWater(n.x,n.y)&&!r.inWater(a,o)&&(n.x=a,n.y=o),n.vx*=Math.exp(-5*t),n.vy*=Math.exp(-5*t),i>.05&&(n.th=Math.atan2(e.moveY,e.moveX)),r.solids.push(n,US);let s=r.half-4;n.x=iC(n.x,-s,s),n.y=iC(n.y,-s,s);let c=Math.hypot(n.x-a,n.y-o);ls(n.pose,c,t>0?c/t:0),vs(n.mesh,n.pose),n.hp=Math.min(100,n.hp+1.5*t)}steerMine(e,t,n){let r=e.controls;if(r.handbrake=t.handbrake,t.stick){let n=XS(Math.atan2(t.moveY,t.moveX)-e.th),i=Math.hypot(t.moveX,t.moveY),a=e.forward,o=this.touchSlide&&e.speed>tC&&Math.abs(n)>$S/5;if(t.brake&&(a>eC&&Math.abs(n)>$S||o)){this.touchSlide=!0,r.handbrake=!0,r.steer=iC(n*2.4,-1,1),r.throttle=i;return}this.touchSlide=!1,Math.abs(n)>2.2&&a<4?(r.throttle=-i,r.steer=iC(-XS(n+Math.PI)*2.5,-1,1)):(r.steer=iC(n*2.4,-1,1),r.throttle=i*(1-Math.min(.6,Math.abs(n)*.4)))}else r.throttle=t.throttle,r.steer+=iC(t.steer-r.steer,-7*n,7*n);t.brake&&(r.throttle=-1)}offence(e,t){if(this.clock<this.offenceAt)return;this.offenceAt=this.clock+1.2,this.soft=!1;let n=Math.ceil(this.heat);this.heat=Math.min(WS,this.heat+e),Math.ceil(this.heat)>n&&this.onToast(t,`bad`),this.job?.kind===`clean`&&(this.onToast(H.cleanGone,`bad`),this.onSound(`late`),this.endJob(!1,`offence`))}againstOneWay(){let e=this.car;if(!e||e.speed<3)return!1;let t=this.world,n=t.roads.nearest(e.x,e.y,12,`drive`);if(!n)return!1;let r=t.roads.lines[n.line];if(!r.oneway||n.d>r.w/2+1.5)return!1;let[i,a]=t.roads.heading({line:n.line,s:n.s,dir:r.oneway});return(e.vx*i+e.vy*a)/e.speed<=-.7}wrongWay(e){let t=this.car;if(!t||this.heat>0||!this.againstOneWay())return;let n=this.world;e.some(e=>Math.hypot(e.x-t.x,e.y-t.y)<75&&e.under===t.under&&!n.solids.blocked(e.x,e.y,t.x,t.y))&&(this.offence(1,H.wrongWay),this.heat>0&&(this.soft=!0))}law(e){let t=this.world,[n,r]=this.pos(),i=this.cars.filter(e=>e.driver===`cop`&&!e.gone);if(this.wrongWay(i),this.heat<=0){this.caughtT=0,this.soft=!1,this.heatTop=0;return}this.soft||(this.heatTop=Math.max(this.heatTop,Math.ceil(this.heat)));let a=!1,o=!1;for(let s of i){let i=Math.hypot(s.x-n,s.y-r);s.stale=i>90&&s.speed<2?s.stale+e:0,s.stale>4&&this.dropCar(s);let c=i<75&&s.under===this.under&&!t.solids.blocked(s.x,s.y,n,r);c&&(a=!0),(this.soft?c&&i<KS:i<8.5)&&(o=!0)}if(this.soft){if(this.againstOneWay()||(this.heat-=e/qS),a||(this.heat-=e/13),this.heat<=0){this.letGo(H.letGo);return}}else a||(this.heat-=e/13,this.heat<=0&&(this.heat=0,this.onToast(H.lostThem,`good`),this.emit({kind:`lost`}),this.skillBonus(`escape`,this.heatTop),this.heatTop=0));this.copT-=e,i.length<Math.ceil(this.heat)&&this.copT<=0&&(this.copT=1.5,this.spawnTraffic(`police`,this.viewR+25,this.viewR+150)),o&&this.speed()<2.2?(this.caughtT+=e,this.caughtT>1.3&&(this.soft?this.letGo(H.warning):this.fine(H.caught,.25))):this.caughtT=Math.max(0,this.caughtT-e)}letGo(e){this.heat=0,this.caughtT=0,this.soft=!1,this.onToast(e,`good`)}fine(e,t){let n=Math.min(this.cash,Math.max(50,Math.round(this.cash*t/10)*10));this.cash-=n,this.run.over||(this.run.score=Math.max(0,this.run.score-n)),this.finedIn=this.run,this.emit({kind:`fined`}),this.heat=0,this.caughtT=0,this.soft=!1,this.me.hp=100,this.frozen=1.6,this.onFlash(n>0?`${e}  −${U(n)}`:e),this.onSound(`fine`);let r=!!this.job?.party,i=!!this.job&&!r;this.job&&this.endJob(!1,`caught`),r&&(this.party=null,this.onPartyEnd(`lost`,0));let a=this.toRoad(120,320);if(a){let e=this.parkedBeside(a);this.addCar(`sedan`,e.car[0],e.car[1],e.th).driver=`none`,[this.me.x,this.me.y]=e.me}this.onToast(H.afterFine(i,!!a),`info`,6e3),this.onSave()}local(e){return this.world.proj.toLocal(e.at.lon,e.at.lat)}get newcomer(){return this.delivered===0}firstRing(e,t,n){let r=this.world,i=this.treeCar(),[a,o]=i?[i.x,i.y]:[e,t],s=n?DS(r.roads,a,o,i?i.th:Math.random()*Math.PI*2):null,c=n?s&&OS(r.roads,s,cS[0]+Math.random()*(cS[1]-cS[0])):r.roads.randomPlace(`traffic`,e,t,lS[0],lS[1]),l=c&&this.standOn(c);if(!l)return null;let[u,d]=r.roads.point(l.line,l.s),f=r.half-25;if(Math.hypot(u-a,d-o)<30||Math.abs(u)>f||Math.abs(d)>f)return null;let p=this.newMarker($l.plain,l),m=this.fieldOf(p),h=m&&r.roads.route(m,a,o);return h&&!h.against&&h.metres<=170&&(p.plan=this.plan(p,kS(r.roads,l,h.pts))),p.plan?p:(this.scene.remove(p.mesh),null)}pickupAt(e,t){let n=this.standOn(e);if(!n)return null;let r=this.newMarker($l[t??`plain`],n);t&&(r.kind=t);let[i,a]=this.pos(),o=this.fieldOf(r);return o&&this.world.roads.route(o,i,a)||this.noWay>=40?(this.noWay=0,r.plan=this.plan(r),r):(this.noWay++,this.scene.remove(r.mesh),null)}standOn(e){let t=ru(this.world.roads,tu(this.world),e.line,e.s);return t===null?null:{...e,s:t}}newMarker(e,t){let[n,r]=this.world.roads.point(t.line,t.s),i=wC(e);return this.scene.add(i),{at:this.world.proj.toLngLat(n,r),mesh:i,colour:e}}markerAt(e,t){let n=wC(e);return this.scene.add(n),{at:t,mesh:n,colour:e}}jobs(e){let t=this.world,[n,r]=this.pos();if(this.job){let t=this.job,[i,a]=this.local(t.to);if(t.care){this.careTick(t,i,a,e);return}if(t.metres=Math.hypot(i-n,a-r),t.wait&&this.speed()>1&&delete t.wait,t.wait||(t.left-=e),t.metres<6.5&&t.party){let e=Math.max(0,(t.clock0??0)-t.left);this.endJob(!0),this.party=null,this.onSound(`run`),this.onPartyEnd(`done`,e),this.onSave();return}if(t.metres<6.5){let e=Yl(t.kind,t.pay,t.left,!!this.car&&this.car.hp>=t.hp0-1),n=Ql(e,this.payLevel());this.cash+=n,this.delivered++;let r=!!t.car0&&t.car0.hp<t.hp0-1,o=r||!!t.car0&&!!this.car&&this.car!==t.car0,s=this.run;if(s.over)this.onToast(`${H.delivered}  +${U(n)}`,`good`);else{s.done++,s.score+=e,this.from&&this.course.legs.push({from:this.from,to:t.to.at,kind:t.kind,...t.gift?{gift:t.gift}:{}});let r=n<e?H.forRunAndCash(U(e),U(n)):`+${U(e)}`;this.onToast(t.gift?`${H.xmasDelivered(t.gift)} (${s.done}/${s.of})  ${r}`:`${H.deliveryOf(s.done,s.of)}  ${r}`,`good`)}this.onSound(!s.over&&s.done>=s.of?`run`:`deliver`),this.arrived(i,a,`+${U(n)}`,!s.over&&s.done>=s.of),this.endJob(!0),t.special&&this.onSpecialDone(o),this.emit({kind:`delivered`,job:t.kind,left:t.left,special:!!t.special,dented:r}),t.gift&&this.emit({kind:`gift`,gift:t.gift,at:t.to.at}),!o&&t.clock0&&t.left>=.4*t.clock0&&this.skillBonus(`perfect`,t.special?2:t.kind===`rush`?1.5:1),this.onSave(),!s.over&&s.done>=s.of&&(s.over=!0,this.emit({kind:`run`,fined:this.finedIn===s}),this.onRunEnd(s.score,s.seconds))}else t.left<=0&&(this.onSound(`late`),this.endJob(!1,`late`),t.party?(this.party=null,this.onPartyEnd(`cold`,0)):this.onToast(H.tooLate,`bad`));return}if(!this.moved&&this.speed()>3&&(this.moved=!0),this.bell){for(let e of this.pickups.splice(0))this.scene.remove(e.mesh);return}if(this.find){this.findTick(e);return}if(this.party){this.pickups.length||this.pickups.push(this.markerAt($l.party,this.party.pick));let e=this.pickups[0],[t,i]=this.local(e);Math.hypot(t-n,i-r)<6.5&&this.takeParty(e);return}if(!this.run.over)for(let e=this.pickups.length-1;e>=0;e--)this.pickups[e].kind&&this.scene.remove(this.pickups.splice(e,1)[0].mesh);if(this.waitOn&&!this.run.over&&this.run.done===0){let e=this.waitOn;if(e.gone||e.hp<=0||!this.cars.includes(e)){this.waitOn=null,this.xmas&&delete this.xmas.onCar;for(let e of this.pickups.splice(0))this.scene.remove(e.mesh)}else{let t=this.world.proj.toLngLat(e.x,e.y);this.pickups.length||this.pickups.push({at:t,mesh:new L,colour:$l.plain}),this.pickups[0].at=t,this.car===e&&(this.waitOn=null,this.take(this.pickups[0])&&this.job&&(this.job.wait=!0));return}}let i=this.run.over?null:this.set?.legs[this.run.done]??null;for(let e=this.pickups.length-1;e>=0;e--){let t=this.pickups[e],[a,o]=this.local(t),s=Math.hypot(a-n,o-r);if(this.asks(t)){if(!this.moved)continue;let e=s<oC||s<160&&this.atStationOf(t);if(this.declined.has(t))s>40&&!e&&this.declined.delete(t);else if(e&&this.speed()<sC&&!this.held){this.offerJob(t);return}else s<6.5&&!this.slowSaid&&(this.slowSaid=!0,this.onToast(H.stopForJob,`info`))}else if(s<6.5){if(this.take(t))return;continue}s>1100&&!i&&(this.scene.remove(t.mesh),this.pickups.splice(e,1))}if(i){this.pickups.length||this.pickups.push(this.markerAt($l.plain,i.from));return}if(!this.run.over){if(this.newcomer&&this.run.done===0&&this.firstTries<30){if(!this.pickups.length){let e=this.firstRing(n,r,this.firstTries++<15);e&&this.pickups.push(e)}return}if(this.pickups.length<3){let e=t.roads.randomPlace(`traffic`,n,r,90,520);if(e){let[n,r]=t.roads.point(e.line,e.s);if(!this.pickups.some(e=>Math.hypot(this.local(e)[0]-n,this.local(e)[1]-r)<150)){let t=this.pickupAt(e);t&&this.pickups.push(t)}}}return}if(this.offerT-=e,this.offerT>0)return;this.offerT=.6;let a=this.lastFrom?this.local({at:this.lastFrom}):null;for(let e of[`fuel`,`fire`,`police`]){let i=Kl[e],o=this.speed()<sC?this.stationHere(e):null,s=o&&a&&(([e,t])=>Math.hypot(e-a[0],t-a[1])<30)(t.roads.point(o.line,o.s)),c=o&&`${o.line}:${Math.round(o.s)}`;if(o&&!s&&c!==this.triedAt){let[e,n]=t.roads.point(o.line,o.s),r=this.pickups.findIndex(e=>e.kind===i);if(r>=0&&Math.hypot(this.local(this.pickups[r])[0]-e,this.local(this.pickups[r])[1]-n)<30)continue;let a=this.pickupAt(o,i);if(a){r>=0&&this.scene.remove(this.pickups.splice(r,1)[0].mesh),this.pickups.push(a);continue}this.triedAt=c}else o||(this.triedAt=null);if(this.pickups.some(e=>e.kind===i))continue;let l=[];for(let i of t.services){if(i.kind!==e)continue;let o=t.roads.nearest(i.x,i.y,150,`traffic`);if(!o)continue;let[s,c]=t.roads.point(o.line,o.s),u=Math.hypot(s-n,c-r);u<40||u>=1e3||a&&Math.hypot(s-a[0],c-a[1])<30||l.push({d:u,p:{line:o.line,s:o.s,dir:1}})}l.sort((e,t)=>e.d-t.d);let u=null;for(let e of l.slice(0,4))if(u=this.pickupAt(e.p,i))break;u&&this.pickups.push(u)}if(!this.pickups.length){let e=t.roads.randomPlace(`traffic`,n,r,90,520),i=e&&this.pickupAt(e);i&&this.pickups.push(i)}}takeParty(e){let t=this.party,n=this.world,[r,i]=this.pos(),a=this.markerAt(eu,t.door),o=this.fieldOf(a),[s,c]=this.local(a),l=Math.abs(s)<n.half-10&&Math.abs(c)<n.half-10&&o?n.roads.route(o,r,i):null,u=l?l.metres:Math.hypot(s-r,c-i)*1.35,d=db(u,t.walk??0);this.job={to:a,metres:u,left:d,clock0:d,pay:0,kind:`plain`,hp0:this.car?this.car.hp:100,party:!0},this.from=e.at,this.lastFrom=e.at,this.routeT=0,this.routePts=null;for(let e of this.pickups.splice(0))this.scene.remove(e.mesh);this.onToast(t.say,`info`),this.onSound(`pickup`)}routeColour(){return this.job||!this.routeTo?eu:this.pickups.includes(this.routeTo)?this.ringNow(this.routeTo):this.routeTo.colour??$l.plain}ringNow(e){return this.flash&&this.wanted(e)?$l.home:e.colour??$l[e.kind??`plain`]}asks(e){return!!e.kind&&this.run.over&&!!this.onOffer&&!this.auto}atStationOf(e){let t=Object.keys(Kl).find(t=>Kl[t]===e.kind),n=t&&this.stationHere(t);if(!n)return!1;let[r,i]=this.world.roads.point(n.line,n.s),[a,o]=this.local(e);return Math.hypot(r-a,i-o)<30}offerJob(e){this.declined.add(e);let t=e.kind,n=this.special&&(!this.special.kinds||this.special.kinds.includes(t))?this.special:null,r=n&&(this.inSquare(n.at)||!!this.doorOf(n));this.onOffer(t,r?n.say[t]:null,t=>{if(t)!this.job&&this.pickups.includes(e)&&this.run.over&&(this.take(e)?(this.declined.delete(e),r&&!this.job?.special&&this.onToast(H.noRoadHome,`info`)):this.onToast(H.noDropOff,`bad`));else{let[e,t]=this.pos();for(let n of this.pickups)n.kind&&Math.hypot(this.local(n)[0]-e,this.local(n)[1]-t)<160&&this.declined.add(n)}},n?void 0:e.plan?.pay)}take(e){let t=this.world,[n,r]=this.pos(),i=this.run.over?null:this.set?.legs[this.run.done],[a,o,s]=bC[this.run.over?2:Math.min(this.run.done,bC.length-1)],c=null,l=0;if(i){c=this.markerAt(eu,i.to);let e=this.fieldOf(c),[a,o]=this.local(c),s=Math.abs(a)<t.half-10&&Math.abs(o)<t.half-10&&e?t.roads.route(e,n,r):null;l=s?s.metres:Math.hypot(a-n,o-r)*1.35}let u=i?i.kind??`plain`:e.kind??`plain`,d=!i&&this.run.over&&e.kind&&(!this.special?.kinds||this.special.kinds.includes(e.kind))?this.special:null;if(d){let e=this.dropFor(d);e&&(c=e.marker,l=e.metres)}let f=!!(d&&c),p=!i&&!c&&e.plan&&e.plan.in===t?e.plan:null;if(p&&(c=p.to,l=p.metres,this.scene.add(c.mesh)),!c){let e=this.dropFrom(n,r,a,o);e&&([c,l]=[e.marker,e.metres])}if(!c)return!1;let[m,h,g]=this.terms(u,l,s),_=i?.gift,[v,y]=this.local(c),b=f||_?null:Uv(t.places??[],v,y),x=b?Wv(b):null,S=_?H.xmasOnBoard(_,this.xmas?.where??``):x&&u===`plain`?H.flashCargo(x.line):g,C=f&&u===`supply`&&d.light!==void 0?{light:d.light}:{},w=f?m*(d.clock??1)+20:m;this.job={to:c,metres:l,left:w,clock0:w,pay:this.run.over?Jl(u,h):h,kind:u,hp0:this.car?this.car.hp:100,car0:this.car,...f?{special:!0}:{},...C,...x?{cargo:x}:{},..._?{gift:_}:{}},this.from=e.at,this.lastFrom=e.at,this.routeT=0,this.routePts=null;for(let e of this.pickups.splice(0))this.scene.remove(e.mesh);return this.onToast(f?d.say[u]:S,`info`),this.onSound(`pickup`),f&&this.onSpecialTaken(u),!0}dropFrom(e,t,n,r,i){let a=this.world,o=a=>{let o=Math.hypot(a.x-e,a.y-t);return o>n*.8&&o<r*(i?1:1.5)},s=a.sights.filter(o),c=(a.places??[]).filter(o),l=a.half-25,[u,d]=uS,f=i?a.roads.heading(i):null;for(let o=0;o<(i?4:10);o++){let p;if(i&&o<2)p=this.dropOn(i);else{let l=c.length>0&&!(o===0&&s.length&&Math.random()<.4),u=(i?o>2:o>=3)?[]:l?c:s,d=u.length?aC(u):null,f=d&&a.roads.nearest(d.x,d.y,l?40:160,`traffic`);p=f?{line:f.line,s:f.s,dir:1}:a.roads.randomPlace(`traffic`,e,t,o<6||i?n:150,o<6||i?r:3e3)}let m=p&&this.standOn(p);if(!m)continue;let[h,g]=a.roads.point(m.line,m.s);if(i&&(Math.abs(h)>l||Math.abs(g)>l))continue;let _=this.newMarker(eu,m),v=this.fieldOf(_),y=v&&a.roads.route(v,e,t),b=!f||o>=2||!!y&&NS(y.pts,Math.atan2(f[1],f[0]));if(y&&b&&(i?!y.against&&y.metres>=u&&y.metres<=d:y.metres<2400))return{marker:_,metres:y.metres};this.scene.remove(_.mesh)}return null}dropOn(e){let t=this.world,[n,r]=uS,i=null;for(let a=0;a<5;a++){let a=OS(t.roads,e,n+15+Math.random()*(r-n-30));if(!a)continue;let[o,s]=t.roads.point(a.line,a.s);if(Uv(t.places??[],o,s))return a;i??=a}return i}terms(e,t,n){let r=Math.max(50,Math.round(t*(.5+(this.run.over?Math.min(this.delivered,pC):this.run.done)*.03)/10)*10);return{plain:[25+t/n,r,H.flashPlain],supply:[32+t/(n*.8),Math.round(r*1.25/10)*10,H.flashSupply],rush:[10+t/(n*1.3),Math.round(r*.9/10)*10,H.flashRush],clean:[28+t/(n*.9),Math.round(r*1.7/10)*10,H.flashClean]}[e]}plan(e,t){let n=e.kind??`plain`;if(!this.run.over&&this.set||this.run.over&&e.kind&&this.special&&(!this.special.kinds||this.special.kinds.includes(e.kind)))return null;let[r,i,a]=bC[this.run.over?2:Math.min(this.run.done,bC.length-1)],[o,s]=this.local(e),c=t?this.dropFrom(o,s,dS[0],dS[1],t):this.dropFrom(o,s,r,i);if(!c)return null;this.scene.remove(c.marker.mesh);let l=this.terms(n,c.metres,a)[1];return{to:c.marker,metres:c.metres,pay:Ql(this.run.over?Jl(n,l):l,this.payLevel()),in:this.world}}stationHere(e){let t=this.world,[n,r]=this.pos();for(let i of t.services){if(i.kind!==e||Math.hypot(i.x-n,i.y-r)>200)continue;let a=t.roads.nearest(i.x,i.y,150,`traffic`);if(!a)continue;let[o,s]=t.roads.point(a.line,a.s);if(Math.hypot(o-n,s-r)<cC||Math.hypot(i.x-n,i.y-r)<cC)return{line:a.line,s:a.s,dir:1}}return null}fieldOf(e){if(e.fieldIn!==this.world){let t=this.world.half-10,[n,r]=this.local(e);e.field=this.world.roads.field(iC(n,-t,t),iC(r,-t,t)),e.fieldIn=this.world}return e.field??null}goal(){if(this.bell){let e=this.bellColour();return(this.bellMark?.for!==this.bell||this.bellMark.m.colour!==e)&&(this.bellMark={for:this.bell,m:{at:this.bell,mesh:new L,colour:e}}),this.bellMark.m}if(this.job)return this.job.to;if(this.find)return this.findStage===`back`?this.findDrop:this.findRing;if(this.guide&&!this.party&&this.run.over){if(this.guideMark?.for!==this.guide){let e=this.world.proj.toLngLat(this.guide.x,this.guide.y);this.guideMark={for:this.guide,m:{at:e,mesh:new L,colour:$l.home}}}return this.guideMark.m}return this.nearestPickup()}nearestPickup(){let e=this.aimed(),t=this.aim&&e.includes(this.aim.m)?this.aim:null;if(t&&this.clock-t.at<mC)return t.m;let[n,r]=this.pos(),i=null,a=1/0,o=1/0,s=null,c=1/0;for(let l of e){let[e,u]=this.local(l),d=Math.hypot(e-n,u-r);d<c&&(c=d,s=l);let f=this.fieldOf(l),p=f?this.world.roads.route(f,n,r,0,this.under):null;if(!p)continue;let m=Math.max(d,p.metres);l===t?.m&&(o=m),m<a&&(a=m,i=l)}let l=i&&t&&Number.isFinite(o)&&!(a<o*hC&&a<o-gC)?t.m:i??s;return this.aim=l?{m:l,at:this.clock}:null,l}aimed(){let e=!this.job&&this.specialHere()&&this.run.over?this.pickups.filter(e=>this.wanted(e)):[];return e.length?e:this.pickups}drawRoute(e,t){let n=e&&this.fieldOf(e),[r,i]=this.pos(),a=n?this.world.roads.route(n,r,i,600,this.under):null;if(this.routePts=a&&a.pts.length>1?a.pts:null,this.wayN++,this.routeAt=e&&this.routePts?this.local(e):null,this.routeM=a&&this.routePts?a.metres:null,this.routeLine.visible=this.showRoute&&!!this.routePts,!this.routeLine.visible||!a)return;this.routeLine.material.color.set(t);let o=new $a;o.add(a.pts,1.7,.4,(e,t)=>this.world.groundY(e,t)),this.routeLine.geometry.dispose(),this.routeLine.geometry=o.geometry()}autopilot(e){let t=this.world;if(!this.car&&this.autoWalk&&this.job){let n=this.fieldOf(this.job.to),r=n?t.roads.route(n,this.me.x,this.me.y,40):null,[i,a]=this.local(this.job.to),[o,s]=[i,a];if(r&&r.metres>8){let e=4;for(let t=1;t<r.pts.length;t++){let n=Math.hypot(r.pts[t][0]-r.pts[t-1][0],r.pts[t][1]-r.pts[t-1][1]);if([o,s]=r.pts[t],(e-=n)<=0)break}}let c=Math.hypot(o-this.me.x,s-this.me.y)||1;this.walk({moveX:(o-this.me.x)/c,moveY:(s-this.me.y)/c,stick:!0,throttle:0,steer:0,brake:!1,handbrake:!1},e);return}if(this.job||(this.autoWalk=!1,this.autoBack=0,this.autoStuck=0,this.autoGoal=null),!this.car){let t=this.carInReach();if(t&&t.hp>40){this.action();return}let n=null;for(let e of this.cars)!e.gone&&e.driver===`none`&&e.hp>40&&(!n||Math.hypot(e.x-this.me.x,e.y-this.me.y)<Math.hypot(n.x-this.me.x,n.y-this.me.y))&&(n=e);if(!n)return;let r=Math.hypot(n.x-this.me.x,n.y-this.me.y)||1;this.walk({moveX:(n.x-this.me.x)/r,moveY:(n.y-this.me.y)/r,stick:!0,throttle:0,steer:0,brake:!1,handbrake:!1},e);return}let n=this.car,r=this.goal(),i=r&&this.fieldOf(r),a=i?t.roads.route(i,n.x,n.y,90):null,o=a?a.metres:1/0;if(!this.job?.party||!this.party?.walk||r!==this.autoGoal||o<this.autoBest-1?(this.autoGoal=r,this.autoBest=o,this.autoStuck=0):this.autoStuck+=e,this.autoBack>0){this.autoBack-=e,n.controls.throttle=-.6,n.controls.steer=0,n.controls.handbrake=!1;return}if(this.autoStuck>4&&o<(this.party?.walk??0)+dC&&Math.abs(n.forward)<2){this.autoStuck=0,this.action(),this.car?this.autoBack=1.5:this.autoWalk=!0;return}if(!r||!a){n.controls.throttle=0;return}let[s,c]=this.local(r);if(a.metres>14){let e=9+Math.abs(n.forward)*.55;for(let n=1;n<a.pts.length;n++){let r=a.pts[n-1],i=a.pts[n],o=Math.hypot(i[0]-r[0],i[1]-r[1]);if(o<.001)continue;let l=Math.min(1,e/o),u=t.leftHand?-1.7:1.7;if(s=r[0]+(i[0]-r[0])*l+(i[1]-r[1])/o*u,c=r[1]+(i[1]-r[1])*l-(i[0]-r[0])/o*u,e-=o,e<=0)break}}n.controls.handbrake=!1,this.pilot(n,s,c,this.autoSpeed,this.autoAvoid,!1,e)}planFind(e,t,n=null){let r=this.world;if(!r)return null;let[i,a]=this.pos(),[o,s]=t?r.proj.toLocal(t.lon,t.lat):[i,a],c=null,l=1/0;for(let e of r.services){let t=e.kind===`fuel`?Math.hypot(e.x-o,e.y-s):1/0;t<l&&(l=t,c=e)}let u=(e,t,n)=>Math.abs(e)<r.half-n&&Math.abs(t)<r.half-n,d=e=>{let t=e&&r.roads.nearest(e.x,e.y,150,`traffic`);if(!t)return null;let[n,i]=r.roads.point(t.line,t.s);return u(n,i,30)?[n,i]:null},[f,p]=n?r.proj.toLocal(n.lon,n.lat):[0,0],m=n?d({x:f,y:p}):null,h=m??d(c);if(!h)return null;let[g,_]=h;for(let t=0;t<80;t++){let t=r.roads.randomPlace(`drive`,i,a,250,520);if(!t)return null;let n=r.roads.lines[t.line];if(!n.traffic||n.kind===`motorway`||n.kind===`primary`)continue;let[o,s]=r.roads.lanePoint(t,n.w/2+1);if(!u(o,s,170)||Math.hypot(o-g,s-_)<120)continue;let[c,l]=r.roads.heading(t);if(!tu(r)(o,s,1.3)||!r.free(o+c*1.6,s+l*1.6,1.2)||!r.free(o-c*1.6,s-l*1.6,1.2)||this.carNear(o,s,7))continue;let d=Cu([o,s]);return{car:r.proj.toLngLat(o,s),th:Math.atan2(l,c),kind:e.kind,colour:e.colour,zone:r.proj.toLngLat(d.x,d.y),r:d.r,to:r.proj.toLngLat(g,_),...m?{garage:!0}:{}}}return null}startFind(e){this.openPlay(),this.find=e,this.findStage=`search`,this.findT=0,this.findSlow=!1,this.findFrom=null}stopFind(e){if(this.find){this.find=null;for(let e of[this.findRing,this.findDrop])e&&this.scene.remove(e.mesh);this.findRing=null,this.findDrop=null,this.findCar=null,e&&this.onFind(e,0)}}findTarget(){let e=this.find;if(!e)return null;let t=this.findCar;if(this.findStage===`back`&&this.findDrop){let[e,t]=this.local(this.findDrop);return{x:e,y:t,drop:!0}}if(this.findStage===`seen`&&t&&!t.gone)return{x:t.x,y:t.y,drop:!1};let[n,r]=this.world.proj.toLocal(e.zone.lon,e.zone.lat),[i,a]=this.pos();return Math.hypot(n-i,r-a)>e.r*.85?{x:n,y:r,drop:!1}:null}goInside(e){this.car||(this.insideS=e,this.me.vx=this.me.vy=0)}get inside(){return this.insideS>0}findHud(){if(!this.find)return null;let e=this.findTarget(),[t,n]=this.pos(),r=e?Math.hypot(e.x-t,e.y-n):null;return this.findStage===`search`?{stage:e?`search`:`look`,metres:r}:{stage:this.findStage,metres:r}}findTick(e){let t=this.find,n=this.world,[r,i]=this.pos(),[a,o]=n.proj.toLocal(t.car.lon,t.car.lat);(!this.findCar||this.findCar.gone)&&this.findStage!==`back`&&Math.abs(a)<n.half-8&&Math.abs(o)<n.half-8&&(this.findCar=this.addCar(t.kind,a,o,t.th,t.colour));let s=this.findCar;if(this.findStage===`back`&&(!s||s.gone)){this.endFind(`wrecked`);return}if(!s||s.gone)return;if(s.hp<=0){if(this.findStage===`search`){this.dropCar(s),this.findCar=null;return}this.endFind(`wrecked`);return}if(this.car===s){this.findStage!==`back`&&(this.findStage=`back`,this.findRing&&this.scene.remove(this.findRing.mesh),this.findRing=null,this.findDrop??=this.markerAt(eu,t.to),this.findFrom??=n.proj.toLngLat(s.x,s.y),this.onFind(`in`,0));let[e,r]=this.local(this.findDrop),i=Math.hypot(e-s.x,r-s.y);i<7.5&&s.speed<2.5?this.endFind(`done`):i<7.5&&!this.findSlow&&(this.findSlow=!0,this.onToast(H.stopToHand,`info`));return}if(this.findStage===`back`&&(this.findStage=`seen`,t.car=n.proj.toLngLat(s.x,s.y),t.th=s.th,this.onFind(`out`,0)),this.findStage===`seen`){this.findRing??=this.markerAt($l.supply,n.proj.toLngLat(s.x,s.y)),this.findRing.at=n.proj.toLngLat(s.x,s.y);return}let c=Math.hypot(s.x-r,s.y-i);if(Tu(c,c<45&&!s.under&&!n.solids.blocked(r,i,s.x,s.y)))this.findStage=`seen`,this.onSound(`pickup`),this.onFind(`spotted`,0);else if(this.findT+=e,this.findT>60&&t.r>55){this.findT=0;let[e,r]=n.proj.toLocal(t.zone.lon,t.zone.lat),i=wu({x:e,y:r,r:t.r},[a,o]);t.zone=n.proj.toLngLat(i.x,i.y),t.r=i.r,this.onFind(`closer`,0)}}endFind(e){let t=this.findCar,n=this.findFrom&&this.world.proj.toLocal(this.findFrom.lon,this.findFrom.lat),[r,i]=t&&!t.gone?[t.x,t.y]:this.pos(),a=n?Math.hypot(r-n[0],i-n[1])*1.3:0;this.stopFind(),this.onFind(e,a),e===`done`&&this.emit({kind:`found`}),this.onSave()}endJob(e,t){if(this.routeLine.visible=!1,this.routePts=null,this.routeT=0,!this.job)return;let n=!!this.job.special,r=this.job.care,i=this.job.pay,a=this.job.gift;this.scene.remove(this.job.to.mesh),this.job=null,!e&&t!==`dropped`&&a===`tree`&&this.xmas&&delete this.xmas.onCar,n&&!e&&this.onSpecialLost(t===`late`||t===`caught`||t===`offence`?t:`dropped`),r&&this.onCare(e?`done`:t===`dented`?`dented`:t===`late`?`late`:`lost`,r,e?Ql(i,this.payLevel()):0)}startCare(e,t,n,r,i,a){if(this.job||this.party||this.find)return null;let o=this.careRing(t.x,t.y,n,r);if(!o)return null;let{marker:s,metres:c}=o;this.run.over||this.openPlay();let l=this.place(e.kind,t.x,t.y,t.th,e);this.seat(l),this.mine=l,this.job={to:s,metres:c,left:0,pay:a?0:i,kind:`plain`,hp0:l.hp,car0:l,care:l,...a?{gem:{what:a.what,need:a.n,got:0,...a.home?{home:a.home}:{}}}:{}},a?.what===`clock`&&(this.job.left=Ob(c,a.n),this.job.gem.need=this.job.left),this.careSlow=!1,this.routeT=0,this.routePts=null;for(let e of this.pickups.splice(0))this.scene.remove(e.mesh);return this.onSound(`pickup`),l}careRing(e,t,n,r){let i=this.world;for(let a=0;a<12;a++){let o=i.roads.randomPlace(`traffic`,e,t,a<8?n:n*.6,a<8?r:r*1.5),s=o&&this.standOn(o);if(!s)continue;let c=this.newMarker(eu,s),l=this.fieldOf(c),u=l&&i.roads.route(l,e,t);if(u&&u.metres<2400)return{marker:c,metres:u.metres};this.scene.remove(c.mesh)}return null}careSlow=!1;careTick(e,t,n,r){let i=e.care;if(e.metres=Math.hypot(t-i.x,n-i.y),i.gone||i.hp<=0){this.endJob(!1,`wrecked`);return}if(i.hp<e.hp0-1&&!e.gem?.back){this.onSound(`late`),this.endJob(!1,`dented`);return}if(e.gem?.what===`clock`&&!e.gem.back&&(e.left-=r,e.left<=0)){e.left=0,this.onSound(`late`),this.endJob(!1,`late`);return}if(this.car!==i||e.metres>=7.5)return;if(e.gem?.what===`near`&&!e.gem.back&&e.gem.got<e.gem.need){this.careSlow||(this.careSlow=!0,this.onToast(H.gemNotYet(e.gem.need-e.gem.got),`info`));return}if(i.speed>=2.5){this.careSlow||(this.careSlow=!0,this.onToast(e.gem?.back?H.gemSlowHome:e.gem?H.gemSlow(e.gem.what):H.stopToHand,`info`));return}if(e.gem?.what===`stops`&&!e.gem.back){e.gem.got++;let t=e.gem.got<e.gem.need?this.careRing(i.x,i.y,kb[0],kb[1]):null;if(t){this.scene.remove(e.to.mesh),e.to=t.marker,this.routePts=null,this.routeT=0,this.careSlow=!1,this.onSound(`pickup`),this.onToast(H.gemStop(e.gem.got,e.gem.need),`good`);return}e.gem.got=e.gem.need}if(e.gem?.home&&!e.gem.back){e.gem.back=!0,this.scene.remove(e.to.mesh),e.to=this.markerAt(eu,e.gem.home),this.routePts=null,this.routeT=0,this.careSlow=!1,this.onSound(`deliver`),this.arrived(t,n,`★`,!1),this.onCare(`won`,i,0),this.onSave();return}if(e.gem){this.onSound(`deliver`),e.gem.back||this.arrived(t,n,`★`,!1),this.endJob(!0),this.onSave();return}this.skillBonus(`perfect`),this.cash+=Ql(e.pay,this.payLevel()),this.delivered++,this.onSound(`deliver`),this.arrived(t,n,`+${U(Ql(e.pay,this.payLevel()))}`,!1);let[a,o]=[Math.cos(i.th),Math.sin(i.th)];this.remove(i),this.endJob(!0);let s=this.world,c=s.roads.nearest(t,n,30,`drive`);if(c){let e={line:c.line,s:c.s,dir:1},[t,n]=s.roads.lanePoint(e,s.roads.lines[c.line].w/2+1);s.free(t,n,1.3)&&!this.carNear(t,n,5)&&(this.addCar(`sedan`,t,n,Math.atan2(o,a)).driver=`none`)}this.emit({kind:`delivered`,job:`plain`,left:0,special:!1,dented:!1}),this.emit({kind:`carDelivered`}),this.onSave()}wanted(e){return!!e.kind&&(!this.special?.kinds||this.special.kinds.includes(e.kind))}specialHere(){return!!this.special&&(this.inSquare(this.special.at)||!!this.doorOf(this.special))}inSquare(e){let[t,n]=this.world.proj.toLocal(e.lon,e.lat);return Math.abs(t)<this.world.half-10&&Math.abs(n)<this.world.half-10}doorOf(e){let t=this.door;if(!t||t.for.lat!==e.at.lat||t.for.lon!==e.at.lon)return null;let[n,r]=this.world.proj.toLocal(t.at.lon,t.at.lat),[i,a]=this.pos();return Math.hypot(n-i,r-a)<lC?t.at:null}dropFor(e){let t=this.world,[n,r]=this.pos();if(this.inSquare(e.at)){let[i,a]=t.proj.toLocal(e.at.lon,e.at.lat);for(let o of[t.roads.nearest(i,a,60,`drive`),t.roads.nearest(i,a,200,`traffic`)]){let i=o?this.standOn({line:o.line,s:o.s,dir:1}):null;if(!i)continue;let a=this.newMarker(eu,i),s=this.fieldOf(a),c=s&&t.roads.route(s,n,r);if(c)return this.door={for:e.at,at:a.at},{marker:a,metres:c.metres};this.scene.remove(a.mesh)}}let i=this.doorOf(e);if(!i)return null;let a=this.markerAt(eu,i),[o,s]=this.local(a);return{marker:a,metres:Math.hypot(o-n,s-r)*uC}}keepDoor(){let e=this.special;if(!e||!this.inSquare(e.at)||this.door&&this.door.for.lat===e.at.lat&&this.door.for.lon===e.at.lon)return;let t=this.dropFor(e);t&&this.scene.remove(t.marker.mesh)}placeMarkers(){let e=1+.08*Math.sin(this.clock*5),t=this.visit,n=this.startCar;this.startMesh.visible=this.markStart&&!!n&&!n.gone&&!this.car&&this.cars.includes(n),n&&this.startMesh.visible&&(this.startMesh.position.set(n.x,this.world.groundY(n.x,n.y)+.05,-n.y),this.startMesh.scale.set(.8*e,1,.8*e)),this.visitMesh.visible=!!t&&this.insideS<=0,t&&(this.visitMesh.position.set(t.x,this.world.groundY(t.x,t.y)+.05,-t.y),this.visitMesh.scale.set(.42*e,1,.42*e)),this.placeWaiting(e),this.flash=this.specialHere()&&this.run.over&&!this.job;let r=this.job||this.find?null:this.goal(),i=Math.sin(this.clock*7)<-.2;for(let t of[...this.pickups,...this.job?[this.job.to]:[],...this.findRing?[this.findRing]:[],...this.findDrop?[this.findDrop]:[]]){let[n,a]=this.local(t),o=Math.abs(n)<this.world.half&&Math.abs(a)<this.world.half;t.mesh.visible=o;let s=t===r;if(this.pickups.includes(t)){let e=this.ringNow(t),n=s&&i?TC:e;t.shown!==n&&(EC(t.mesh,n),t.shown=n)}if(t===this.routeTo&&this.routeLine.visible&&this.routeLine.material.color.set(this.routeColour()),!o)continue;t.mesh.position.set(n,this.world.groundY(n,a)+nb((e,t)=>this.world.groundY(e,t),n,a,5*e),-a);let c=s?1.3+.12*Math.sin(this.clock*7):1;t.mesh.scale.set(e*c,1,e*c)}}placeWaiting(e){let t=this.waiting;if(!t)return;let[n,r]=this.world.proj.toLocal(t.at.lon,t.at.lat),i=this.world.half;if(t.group.visible=Math.abs(n)<i&&Math.abs(r)<i,!t.group.visible)return;let a=this.world.groundY(n,r);t.group.position.set(n,a+.05,-r);let o=t.people.length,s=(.42+.14*(o-1))*e;t.ring.scale.set(s,1,s);let[c,l]=this.pos(),u=Math.atan2(l-r,c-n),d=-Math.sin(u),f=Math.cos(u);t.people.forEach((e,t)=>{let n=(t-(o-1)/2)*1.25;e.position.set(d*n,0,-f*n),e.rotation.y=u})}update(e,t){let n=Math.max(0,Math.min(e,.05)),r=this.slowT>0?n*rC:n;this.slowT=Math.max(0,this.slowT-n);let i=this.turned(t);if(this.held){this.present();return}for(let e of this.ticks)e(r);let a=this.world;this.bridged.clear(),this.clock+=r,this.frozen>0&&(this.frozen-=r);let o=this.frozen<=0;this.auto&&o?this.autopilot(r):this.car&&!this.sinking?this.steerMine(this.car,i,r):this.car?Object.assign(this.car.controls,{throttle:0,steer:0,handbrake:!1}):o&&this.insideS>0?this.insideS=Math.max(0,this.insideS-r):o&&this.walk(i,r);for(let e of this.cars)e.gone||e.driver!==`ai`&&e.driver!==`cop`||this.drive(e,r);let s=0;for(let e of this.cars)e.heavy=e===this.car&&this.job?.kind===`supply`?this.job.light??1:0,e.knock=0,s=Math.max(s,e.speed);let c=Math.max(1,Math.ceil(s*r/.45)),l=r/c;for(let e=0;e<c;e++){for(let e of this.cars)!e.gone&&!e.asleep&&e.step(l,a);for(let e=0;e<this.cars.length;e++){let t=this.cars[e];if(!t.gone)for(let n=e+1;n<this.cars.length;n++){let e=this.cars[n];if(e.gone||t.asleep&&e.asleep||t.under!==e.under||(YS(t.kind)||YS(e.kind))&&Math.abs(t.x-e.x)<80&&Math.abs(t.y-e.y)<80&&this.apart(t,e))continue;let r=t===this.car?t:e===this.car?e:null,i=0,a=0;if(r){let n=r===t?e:t,o=Math.hypot(n.x-r.x,n.y-r.y)||1;i=(r.vx*(n.x-r.x)+r.vy*(n.y-r.y))/o,a=(n.vx*(r.x-n.x)+n.vy*(r.y-n.y))/o}let o=Ll(t,e);if(r&&o>5&&i>_C){let n=r===t?e:t;n.driver===`cop`?yC(i,a,this.chasing(n))&&this.offence(1,H.rammedPolice):n.driver===`ai`&&o>9&&this.offence(1,H.crash)}}}}for(let e of this.cars)!e.gone&&!e.asleep&&e.driver===`ai`&&e.hp>0&&YS(e.kind)&&this.onRails(e,r);this.car&&this.car.knock>2.5&&this.onSound(`crash`,Math.min(1,this.car.knock/16)),this.stepPeople(r),this.bumps();let[u,d]=this.pos();for(let e of this.cars){if(e.gone)continue;let t=Math.hypot(e.x-u,e.y-d);if(!e.under&&a.inWater(e.x,e.y)){if(e===this.car){this.sinking||(this.sinking={car:e,t:0,shore:this.dry},this.onToast(H.splash,`bad`),this.onSound(`splash`));continue}this.dropCar(e)}else e===this.car?(this.dry=[e.x,e.y],e.speed>1&&!e.under&&a.inStream(e.x,e.y)&&this.ford(e,r)):(e.driver===`ai`||e.driver===`cop`)&&(t>(this.chasing(e)?420:this.viewR+190)||Math.abs(e.x)>a.half-8||Math.abs(e.y)>a.half-8||e.hp<=0&&t>this.viewR+20?this.dropCar(e):e.hp<=0&&(e.driver=`none`,e.rail=null))}if(this.sinking&&this.sink(r),this.sweep(),!this.car&&o&&a.inWater(this.me.x,this.me.y)&&(this.onToast(H.splash,`bad`),this.onSound(`splash`),this.toRoad(0,0)),this.me.hp<=0&&this.fine(H.knockedOut,.15),this.blowT>0){this.blowT-=r;let e=this.blown;if(e)for(let t=0;t<2;t++)this.cloud(e.x+(Math.random()-.5)*5,e.y+(Math.random()-.5)*5,.8+Math.random()*2.5,aC(CC));this.blowT<=0&&(this.blown=null,this.fine(H.wrecked,.15))}else this.car&&this.car.hp<=0&&o&&(this.blown=this.car,this.blowT=.9,this.frozen=1,this.car.controls.throttle=0,this.car.vx*=.3,this.car.vy*=.3,this.onSound(`crash`,1));if(o&&this.drivingSkill(r),this.skidMarks(r),this.spawnT-=r,this.spawnT<=0){if(this.spawnT=.25,this.cars.filter(e=>e.driver===`ai`||e.driver===`cop`).length<zS){let e=Math.random();this.spawnTraffic(e<.07?`police`:e<.2?`bus`:e<.65?`sedan`:e<.83?`van`:`sport`,this.viewR+20,this.viewR+150)}a.roads.hasTrams&&this.cars.filter(e=>e.kind===`tram`).length<3&&this.spawnTraffic(`tram`,this.viewR+25,this.viewR+220),a.roads.hasTrains&&this.cars.filter(e=>e.kind===`train`).length<2&&this.spawnTraffic(`train`,this.viewR+30,this.viewR+170),this.people.length<BS&&this.spawnPerson(),this.maybeLoadNext()}if(o&&(this.law(r),this.run.over||(this.run.seconds+=r),this.jobs(r),this.routeT-=r,this.routeT<=0)){this.routeT=.3;let e=this.goal();this.routeTo=this.job?null:e,this.drawRoute(e,this.routeColour())}this.draw(r)}draw(e){let t=this.world;for(let e of this.cars)if(e.place(t),e.lights.length){let t=this.chasing(e)?Math.floor(this.clock*6)%2:-1;e.lights.forEach((e,n)=>e.material.emissiveIntensity=t<0?.25:t===n?3:.1)}this.me.mesh.visible=!this.car&&this.insideS<=0;let n=this.mine;this.mineRing.visible=!this.car&&!!n&&!n.gone&&n.hp>0,n&&this.mineRing.visible&&this.mineRing.position.set(n.x,t.groundY(n.x,n.y)+.6,-n.y),this.me.mesh.position.set(this.me.x,t.groundY(this.me.x,this.me.y),-this.me.y),this.me.mesh.rotation.y=this.me.th,this.placeMarkers(),this.drawTrees(e),this.puff(e),this.view(e)}drawTrees(e){let t=this.world,n=!this.job&&this.waitOn&&!this.waitOn.gone?this.waitOn:null,r=this.job?.gift??(n?`tree`:null),i=this.job?.gift?this.car:n,a=r?i?i.mesh:this.me.mesh:null;if(this.load&&(this.load.gift!==r||this.load.holder!==a)&&(this.load.mesh.removeFromParent(),this.load=null),r&&a&&!this.load){let e=i?Cx(r,i):wx(r);a.add(e),this.load={gift:r,holder:a,mesh:e}}if(this.load?.gift===`sled`&&this.car){let t=Math.abs(this.car.speed);this.trotT+=e*(2+t*.7),Tx(this.load.mesh,this.trotT,t)}this.treesIn!==t&&this.putTrees(t);for(let e of this.treeMeshes)e.visible=!this.hideTrees;this.treeMeshes.length&&!this.hideTrees&&ix(this.clock)}putTrees(e){for(let e of this.treeMeshes.splice(0))this.scene.remove(e);this.treesIn=e;for(let t of this.trees){let[n,r]=e.proj.toLocal(t.lon,t.lat);if(Math.abs(n)>e.half||Math.abs(r)>e.half)continue;let i=nx();i.position.set(n,e.groundY(n,r),-r),i.visible=!this.hideTrees,this.scene.add(i),this.treeMeshes.push(i)}}hideTrees=!1;treeCar(){if(this.car)return this.car;let[e,t]=this.pos(),n=n=>!!n&&!n.gone&&n.hp>0&&!YS(n.kind)&&n.kind!==`bus`&&this.cars.includes(n)&&Math.hypot(n.x-e,n.y-t)<40;return n(this.startCar)?this.startCar:n(this.mine)?this.mine:this.cars.filter(e=>e.driver===`none`&&n(e)).sort((n,r)=>Math.hypot(n.x-e,n.y-t)-Math.hypot(r.x-e,r.y-t))[0]??null}setTrees(e){this.trees=e.map(e=>({lat:e.lat,lon:e.lon})),this.treesIn=null}ears(){let e=this.car,[t,n]=this.pos(),r=0,i=0;for(let e of this.cars){if(e.gone)continue;let a=Math.hypot(e.x-t,e.y-n);e.driver===`cop`&&this.heat>0&&e.hp>0?r=Math.max(r,1-a/190):e.kind===`train`&&e.look!==`funicular`&&e.speed>3&&(i=Math.max(i,1-a/150))}return{driving:!!e&&e.hp>0,speed:e?Math.abs(e.forward):0,throttle:e?Math.min(1,Math.abs(e.controls.throttle)):0,skid:!!e&&e.hp>0&&(e.controls.handbrake&&e.speed>7||e.speed>6&&Jx(e)>.3),siren:Math.max(0,r),train:Math.max(0,i)}}watch(e){this.view(Math.max(0,Math.min(e,.05)))}overview(){this.rising=!0,this.descent=0}shot(){return{x:this.cam.x,y:this.cam.y,h:this.cam.h,yaw:this.yaw,tilt:0}}comeDown(){this.rising&&(this.rising=!1,this.descentFrom=this.cam.h,this.descent=RS,this.pace.hold=4.9)}view(e){let t=this.world,[n,r]=this.pos(),[i,a]=this.vel(),o=Math.hypot(i,a),s=1-Math.exp(-4*e),c=this.car?.5:0,[l,u]=[this.cam.x,this.cam.y],d=this.corner?.chase;this.camLock?[this.cam.x,this.cam.y]=this.camLock:d?(this.cam.x=n,this.cam.y=r):(this.cam.x+=(n+i*c-this.cam.x)*s,this.cam.y+=(r+a*c-this.cam.y)*s),this.camV=d?[i,a]:e>0?[(this.cam.x-l)/e,(this.cam.y-u)/e]:[0,0];let f=Math.max(1,1/this.camera.aspect)**.8,p=(this.car?60+o*2.7:40)*f;if(p=Math.max(p,t.solids.tallestNear(n,r,45)+34),this.rising)this.cam.h+=(LS*f-this.cam.h)*(1-Math.exp(-.8*e));else if(this.descent>0){this.descent-=e;let t=iC(1-this.descent/RS,0,1),n=t*t*t*(t*(t*6-15)+10),r=this.descentFrom||LS*f;this.cam.h=Math.exp(Math.log(r)+(Math.log(p)-Math.log(r))*n)}else this.cam.h+=(p-this.cam.h)*(1-Math.exp(-1.8*e));if(this.ghost.visible=!this.rising&&(this.under||t.roofs.over(n,r)),this.tunnelShadows(t),this.showBore(t),this.ghost.visible){let e=this.car;this.ghost.scale.set(e?e.spec.len:.9,1,e?e.spec.wid:.9),this.ghost.position.set(n,t.groundY(n,r)+.3,-r),this.ghost.rotation.y=e?e.th:this.me.th}if(d){if(!this.camLock){let t=XS((this.car?.th??this.yaw)-this.yaw),n=this.chaseCar!==this.car,r=n?t:t*(1-Math.exp(-7*e));this.yaw=XS(this.yaw+r),this.yawSpeed=n||e<=0?0:iC(r/e,-4,4),this.chaseCar=this.car}}else{let t=this.turnView&&!this.rising&&!this.corner?this.car?this.car.th:this.yaw:Math.PI/2;this.yaw=XS(this.yaw+XS(t-this.yaw)*(1-Math.exp(-2.2*e)))}Ei(this.yaw);let m={x:this.cam.x,y:this.cam.y,h:this.cam.h,yaw:this.yaw,tilt:0},h=this.director?.(e,m)??m;this.camera.up.set(Math.cos(h.yaw),0,-Math.sin(h.yaw));let g=t.groundY(h.x,h.y),_=Math.sin(h.tilt)*h.h;this.camera.position.set(h.x-Math.cos(h.yaw)*_,g+Math.cos(h.tilt)*h.h,-(h.y-Math.sin(h.yaw)*_)),this.camera.lookAt(h.x,g,-h.y);let v=h.h*Math.tan(FS*Math.PI/360);this.viewR=Math.hypot(v,v*this.camera.aspect)*(1+2*Math.sin(h.tilt)),this.corner&&(this.viewR=this.corner.viewR);let y=this.corner?this.corner.reach:Math.max(120,this.viewR*1.15);this.sun.target.position.set(h.x,g,-h.y),this.sun.position.set(h.x-275,g+390,-h.y-275);let b=this.sun.shadow.camera;if(b.right!==y){b.left=-y,b.right=y,b.top=y,b.bottom=-y;let e=500*Math.hypot(.55,.78,.55);b.near=Math.max(10,e-y-160),b.far=e+y+120,this.sun.shadow.bias=-.46/(b.far-b.near),b.updateProjectionMatrix()}this.snow(e,t,h),this.present(h.x,h.y,g)}snowfall=null;snowWhere=null;winter(){return!!this.snowWhere&&by(this.snowWhere[1])}snow(e,t,n){this.snowWhere?.[0]!==t&&(this.snowWhere=[t,t.proj.toLngLat(0,0).lat]);let r=by(this.snowWhere[1]);Jp.value=r?wy:0;let i=t.model.overlay;i.snow!==r&&(i.snow=r,t.model.repaint()),r&&!this.snowfall&&(this.snowfall=new Ay(this.small),this.scene.add(this.snowfall.points)),this.snowfall?.frame(e,r&&this.render,n,FS,this.camera.aspect,this.canvas.height/2,this.ratio)}showBore(e){let t=-1;if(this.under&&!this.rising){let[n,r]=this.pos(),i=e.roads.nearest(n,r,25,`drive`,!1,!0);i&&(t=i.line)}if(this.bore&&(this.bore.world!==e||!this.bore.run.includes(t))&&(this.scene.remove(this.bore.mesh),this.bore.mesh.geometry.dispose(),this.bore.mesh.material.dispose(),this.bore=null),t>=0&&!this.bore){let n=e.roads.tunnelRun(t),r=lo(e.roads,n,(t,n)=>e.groundY(t,n));this.scene.add(r),this.bore={world:e,run:n,mesh:r}}}tunnelShadows(e){let t=0;if(e.tunnels.any&&!this.rising){let[n,r]=this.pos();for(let i of this.cars){if(i.gone||!i.under||i===this.car||Math.hypot(i.x-n,i.y-r)>this.viewR+20)continue;let a=this.shadows[t];if(a||(a=new q(this.ghost.geometry,IS),a.renderOrder=19,this.scene.add(a),this.shadows.push(a)),a.visible=!0,a.scale.set(i.spec.len,1,i.spec.wid),a.position.set(i.x,e.groundY(i.x,i.y)+.25,-i.y),a.rotation.y=i.th,++t>=12)break}}for(let e=t;e<this.shadows.length;e++)this.shadows[e].visible=!1}present(e=this.cam.x,t=this.cam.y,n=this.world.groundY(e,t)){this.render&&(this.corner?this.corner.render(this.renderer,this.scene,e,t,n):this.renderer.render(this.scene,this.camera))}boardStart(){let e=this.startCar??this.carInReach();return!e||e.gone?!1:(e.driver=`player`,e.path=null,this.car=e,this.mine=e,this.descent=0,!0)}snapshot(e,t){let n=e=>{let t=this.snapIds.get(e);return t===void 0&&this.snapIds.set(e,t=++this.snapNext),t},r=e=>Math.round(e*100)/100,i=(e,n)=>Math.hypot(e-this.cam.x,n-this.cam.y)<t,a=[],o=e=>{let t=e.children[0];t&&e.visible&&e.parent&&a.push([`#`+t.material.color.getHexString(),r(e.position.x),r(e.position.y),r(e.position.z),r(e.scale.x)])};for(let e of[...this.pickups,...this.job?[this.job.to]:[],...this.findRing?[this.findRing]:[],...this.findDrop?[this.findDrop]:[]])o(e.mesh);o(this.visitMesh),o(this.startMesh);let s=[];for(let e of this.people){let t=this.crowd.looks[e.fig];if(!t||!i(e.x,e.y))continue;let a=this.lookMore.get(t);if(a===void 0){let e={...t};for(let t of[`shirt`,`trousers`,`skin`,`hair`])delete e[t];a=Object.keys(e).length?JSON.stringify(e):``,this.lookMore.set(t,a)}let o=[n(e),t.shirt,t.trousers,t.skin,t.hair,r(e.x),r(e.y),r(e.th),r(e.pose.phase),r(e.pose.swing),+(e.state===`down`)];a&&o.push(a),s.push(o)}let c=null;if(this.routeLine.visible&&this.routePts){let t=this.waySent!==this.wayN||e-this.waySentAt>900;t&&(this.waySent=this.wayN,this.waySentAt=e),c=[this.wayN,`#`+this.routeLine.material.color.getHexString(),t?this.routePts.flatMap(([e,t])=>[Math.round(e*10)/10,Math.round(t*10)/10]):null]}let l=this.world.proj.center,[u,d]=this.vel();return{v:2,t:e,o:[l.lon,l.lat],turn:this.corner?.chase?[this.yaw,this.yawSpeed]:void 0,cam:[r(this.cam.x),r(this.cam.y),r(this.camV[0]),r(this.camV[1])],me:[r(this.me.x),r(this.me.y),r(this.me.th)],car:this.car?n(this.car):-1,pv:[r(u),r(d)],cars:this.cars.filter(e=>!e.gone&&(e===this.car||!e.under&&i(e.x,e.y))).map(e=>[n(e),e.kind,e.colour,e.look,r(e.x),r(e.y),Math.round(e.th*1e3)/1e3]),people:s,rings:a,way:c,press:null,nx:this.nextAt?[this.nextAt.lon,this.nextAt.lat]:null}}sameSquare(e){let t=this.world?.proj.center;return!!t&&Math.abs(t.lon-e.o[0])<1e-7&&Math.abs(t.lat-e.o[1])<1e-7}prefetchSquare(e){let t=`${e.lon},${e.lat}`;if(this.pre?.key===t)return;this.pre?.world.then(e=>e.dispose(),()=>void 0);let n=ab.load(e,this.texturePx);n.catch(()=>void 0),this.pre={key:t,world:n}}async followSquare(e){let t=this.pre?.key===`${e.lon},${e.lat}`?this.pre:null;t&&(this.pre=null);let n=await(t?t.world:ab.load(e,this.texturePx));this.loadVersion++,this.loading=!1,this.clear(),this.clearSkids(),this.world=n,this.scene.add(n.model.group),this.car=null,this.descent=0,this.rising=!1}follow(e,t,n){let r=iC(t,0,.1),i=this.world,a=1-Math.exp(-18*r),o=(e,t,n,r)=>{Math.hypot(e.x-t,e.y-n)>25?(e.x=t,e.y=n,e.th=r):(e.x+=(t-e.x)*a,e.y+=(n-e.y)*a,e.th+=XS(r-e.th)*a)},s=new Set;for(let[t,r,i,c,l,u,d]of e.cars){s.add(t);let f=this.puppets.get(t);if(f)t===e.car?(f.x=l+e.pv[0]*n,f.y=u+e.pv[1]*n,f.th+=XS(d-f.th)*Math.min(1,a*2)):o(f,l,u,d);else{let e=new Fl(r,i,void 0,c);e.driver=`none`,e.x=l,e.y=u,e.th=d,this.cars.push(e),this.scene.add(e.mesh),this.puppets.set(t,e)}}for(let[e,t]of this.puppets){if(s.has(e))continue;this.scene.remove(t.mesh);let n=this.cars.indexOf(t);n>=0&&this.cars.splice(n,1),this.puppets.delete(e)}this.car=e.car>=0?this.puppets.get(e.car)??null:null,s.clear();for(let[t,n,r,a,c,l,u,d,f,p,m,h]of e.people){let e=this.puppetPeople.get(t);if(e)o(e,l,u,d),e.pose.phase=f,e.pose.swing=p,e.down=!!m;else{let i={};if(h)try{i=JSON.parse(h)}catch{}let o=this.crowd.add({...i,shirt:n,trousers:r,skin:a,hair:c});if(o<0)continue;e={fig:o,x:l,y:u,th:d,pose:{phase:f,swing:p},down:!!m},this.puppetPeople.set(t,e)}s.add(t),this.crowd.place(e.fig,e.x,i.groundY(e.x,e.y),-e.y,e.th,e.pose,e.down)}for(let[e,t]of this.puppetPeople)s.has(e)||(this.crowd.remove(t.fig),this.puppetPeople.delete(e));e.rings.forEach(([e,t,n,r,i],a)=>{let o=this.puppetRings[a];o?o.userData.colour!==e&&(EC(o,e),o.userData.colour=e):(o=this.puppetRings[a]=wC(e),o.userData.colour=e,this.scene.add(o)),o.visible=!0,o.position.set(t,n,r),o.scale.set(i,1,i)});for(let t=e.rings.length;t<this.puppetRings.length;t++)this.puppetRings[t].visible=!1;if(e.car<0?o(this.me,e.me[0]+e.pv[0]*n,e.me[1]+e.pv[1]*n,e.me[2]):[this.me.x,this.me.y,this.me.th]=e.me,e.way){let[t,n,r]=e.way;if(r&&t!==this.wayShown&&r.length>=4){let e=[];for(let t=0;t+1<r.length;t+=2)e.push([r[t],r[t+1]]);let n=new $a;n.add(e,1.7,.4,(e,t)=>i.groundY(e,t)),this.routeLine.geometry.dispose(),this.routeLine.geometry=n.geometry(),this.wayShown=t}this.routeLine.material.color.set(n),this.routeLine.visible=t===this.wayShown}else this.routeLine.visible=!1;e.turn&&(this.yaw=XS(e.turn[0]+e.turn[1]*Math.min(n,.1))),this.camLock=[e.cam[0]+e.cam[2]*n,e.cam[1]+e.cam[3]*n],this.clock+=r,this.draw(r)}cloud(e,t,n,r){let i=this.noSmoke?void 0:this.smoke.find(e=>e.life<=0);return i?(i.life=1,i.mesh.visible=!0,i.mesh.material.color.set(r),i.mesh.position.set(e,this.world.groundY(e,t)+n,-t),!0):!1}puff(e){if(this.smokeT-=e,this.smokeT<=0){this.smokeT=.09;let[e,t]=this.pos();for(let n of this.cars)if(!(n.hp>=35||Math.hypot(n.x-e,n.y-t)>this.viewR)&&!this.cloud(n.x+Math.cos(n.th)*n.a+(Math.random()-.5),n.y+Math.sin(n.th)*n.a+(Math.random()-.5),1.4,n.hp<=0?`#1c1c1c`:`#6a6a6a`))break}for(let t of this.smoke)t.life<=0||(t.life-=e/1.4,t.mesh.position.y+=3*e,t.mesh.scale.setScalar(1+(1-t.life)*2.2),t.mesh.material.opacity=Math.max(0,t.life)*.5,t.life<=0&&(t.mesh.visible=!1))}mapView(){let[e,t]=this.pos(),n=this.find,r=n&&this.findStage===`search`?(([e,t])=>({x:e,y:t,r:n.r}))(this.world.proj.toLocal(n.zone.lon,n.zone.lat)):null,i=this.findCar,a=n&&i&&!i.gone&&this.findStage!==`search`&&this.car!==i?{at:[i.x,i.y],colour:n.colour}:null;return{x:e,y:t,th:this.car?this.car.forward<-.5?this.car.th+Math.PI:this.car.th:this.me.th,pickups:this.job?[]:this.pickups.map(e=>({at:this.local(e),colour:this.ringNow(e)})),drop:this.job?this.local(this.job.to):this.findDrop?this.local(this.findDrop):null,zone:r,sought:a,cops:this.heat>0?this.cars.filter(e=>e.driver===`cop`&&!e.gone).map(e=>[e.x,e.y]):[],route:this.routePts,routeColour:this.routeColour()}}byRoad(e,t,n){let r=this.routeAt;return!this.car||!r||this.routeM===null||Math.hypot(r[0]-e,r[1]-t)>25?null:Math.max(n,this.routeM)}hud(){let[e,t]=this.pos(),n=null,r=null;if(this.bell){let[n,i]=this.world.proj.toLocal(this.bell.lon,this.bell.lat);r={x:n,y:i,d:Math.hypot(n-e,i-t),kind:`bell`,colour:this.bellColour()}}else if(this.job){let[n,i]=this.local(this.job.to);r={x:n,y:i,d:Math.hypot(n-e,i-t),kind:`drop`,colour:eu}}else if(this.find){let n=this.findTarget();n&&(r={x:n.x,y:n.y,d:Math.hypot(n.x-e,n.y-t),kind:n.drop?`drop`:`guide`,colour:n.drop?eu:$l.supply})}else if(this.guide&&!this.party&&this.run.over)r={...this.guide,d:Math.hypot(this.guide.x-e,this.guide.y-t),kind:`guide`,colour:$l.home};else{let n=this.nearestPickup();if(n){let[i,a]=this.local(n);r={x:i,y:a,d:Math.hypot(i-e,a-t),kind:`job`,colour:this.ringNow(n)}}}if(r){let i=this.world.half,a=(e,t)=>new w(e,this.world.groundY(iC(e,-i,i),iC(t,-i,i)),-t).project(this.eyeCam()),o=a(r.x,r.y),s=null,c=this.routeAt;if(this.car&&c&&Math.hypot(c[0]-r.x,c[1]-r.y)<25){let n=Es(this.routePts,e,t,Ts(this.speed()));if(n){let r=a(n[0],n[1]),i=a(e,t);Math.hypot(r.x-i.x,r.y-i.y)>1e-4&&(s=[r.x-i.x,r.y-i.y])}}n={ndcX:o.x,ndcY:o.y,metres:r.d,road:this.byRoad(r.x,r.y,r.d),kind:r.kind,colour:r.colour,way:s}}let i=``;if(this.car)this.car.hp<=0&&(i=`wrecked`);else{let e=this.carInReach();e?i=e.driver===`none`?H.hintGetIn:e.kind===`bus`?H.hintTakeBus:H.hintTakeCar:this.subwayHere()>=0&&(i=H.hintSubway)}for(let e of this.hints){let t=e();if(t){i=t;break}}return{cash:this.cash,heat:Math.ceil(this.heat),soft:this.soft,health:Math.max(0,this.me.hp),carHp:this.car?this.car.hp:null,kmh:this.speed()*3.6,job:this.job?{left:this.job.left,metres:this.job.metres,road:this.byRoad(...this.local(this.job.to),this.job.metres),pay:this.job.pay,kind:this.job.kind,party:!!this.job.party,care:!!this.job.care,cargo:this.job.gift?H.giftName[this.job.gift]:this.job.cargo?.what??null,gem:this.job.gem?{...this.job.gem}:null}:null,hint:i,target:n,delivered:this.delivered,tags:this.job?[]:this.pickups.flatMap(e=>{if(!e.plan)return[];let[t,n]=this.local(e),r=new w(t,this.world.groundY(iC(t,-this.world.half,this.world.half),iC(n,-this.world.half,this.world.half))+14,-n).project(this.eyeCam());return Math.abs(r.x)>.95||Math.abs(r.y)>.9||r.z>1?[]:[{pay:e.plan.pay,ndcX:r.x,ndcY:r.y,colour:this.ringNow(e)}]}),sights:this.world.sights.flatMap(e=>{let t=new w(e.x,this.world.groundY(e.x,e.y)+12,-e.y).project(this.eyeCam());if(Math.abs(t.x)<.9&&Math.abs(t.y)<.82)return[{name:e.name,ndcX:t.x,ndcY:t.y,metres:null}];let[n,r]=this.pos(),i=Math.hypot(e.x-n,e.y-r);if(i>320)return[];let a=Math.max(Math.abs(t.x)/.8,Math.abs(t.y)/.72);return[{name:e.name,ndcX:t.x/a,ndcY:t.y/a,metres:i}]}),run:this.run.over?null:{n:this.run.done+1,of:this.run.of,score:this.run.score},find:this.findHud(),skill:{total:this.skill.save.total,combo:this.skill.combo,pending:this.skill.pending,drifting:this.skill.driftS>.3}}}turned(e){if(Math.abs(this.yaw-Math.PI/2)<1e-4)return e;let t=Math.cos(this.yaw),n=Math.sin(this.yaw);return{...e,moveX:e.moveY*t+e.moveX*n,moveY:e.moveY*n-e.moveX*t}}lookMore=new WeakMap;eyeCam(){return this.corner?.camera??this.camera}onScreen(e,t,n=0){let r=new w(e,this.world.groundY(iC(e,-this.world.half,this.world.half),iC(t,-this.world.half,this.world.half))+n,-t).project(this.eyeCam());return[r.x,r.y]}drivingSkill(e){let t=this.car,n=!!t&&(t.hp<=0||!!this.sinking),r=n&&!this.skillDown;this.skillDown=n;let i=t&&!this.auto&&(!n||r)?t:null,a=[];if(i)for(let e of this.cars)e!==i&&!e.gone&&e.hp>0&&(e.driver===`ai`||e.driver===`cop`)&&e.speed>1.5&&Math.abs(e.x-i.x)<20&&Math.abs(e.y-i.y)<20&&a.push([e,e]);this.skill.step(e,i,a,e=>{let n=this.job?.gem;n?.what===`near`&&e.kind===`move`&&e.move===`near`&&t===this.job?.care&&n.got<n.need&&(n.got++,this.careSlow=!1),this.onSkill(e,t?this.onScreen(t.x,t.y,2):null)},r)}skillBonus(e,t=1){let[n,r]=this.pos();this.skill.bonus(e,e=>this.onSkill(e,this.onScreen(n,r,2)),t)}arrived(e,t,n,r){let i=[`#ffd400`,`#fff3a6`,`#5fd08a`,`#ffffff`];for(let n=0;n<16;n++){let r=n/16*Math.PI*2,a=2+Math.random()*3;if(!this.cloud(e+Math.cos(r)*a,t+Math.sin(r)*a,.6+Math.random()*2.5,i[n%i.length]))break}this.onPop(n,this.onScreen(e,t,3)),r&&(this.slowT=nC)}clearSkids(){for(let e of this.skids)e.life=0,e.mesh.visible=!1;this.skidFrom=null}skidMarks(e){let t=this.car,n=!!t&&t.hp>0&&!this.sinking&&t.speed>6&&(Jx(t)>.3||t.controls.handbrake&&t.speed>7);if(!t||!n)this.skidFrom=null;else{let e=Math.cos(t.th),n=Math.sin(t.th),r=t.spec.len/2-.85,i=t.spec.wid/2-.15,a=[-1,1].map(a=>[t.x-e*r+n*i*a,t.y-n*r-e*i*a]),o=this.skidFrom??a;if(!this.skidFrom||Math.hypot(a[0][0]-o[0][0],a[0][1]-o[0][1])>.5){for(let e=0;e<2;e++){let[n,r]=o[e],[i,s]=a[e],c=Math.min(4,Math.hypot(i-n,s-r)),l=(n+i)/2,u=(r+s)/2,d=this.skids[this.skidNext];this.skidNext=(this.skidNext+1)%this.skids.length,d.life=1,d.mesh.visible=!0,d.mesh.scale.set(Math.max(.4,c+.15),1,1),d.mesh.position.set(l,this.world.groundY(l,u)+.1,-u),d.mesh.rotation.y=c>.05?Math.atan2(s-r,i-n):t.th}this.skidFrom=a}}for(let t of this.skids)t.life<=0||(t.life-=e/QS,t.mesh.material.opacity=Math.max(0,t.life)*.45,t.life<=0&&(t.mesh.visible=!1))}},OC=[[52.52,13.405,`Berlin`],[53.5511,9.9937,`Hamburg`],[48.1374,11.5755,`Munich`,`München`,`Muenchen`],[50.9375,6.9603,`Cologne`,`Köln`,`Koeln`],[50.1109,8.6821,`Frankfurt`,`Frankfurt am Main`],[48.7758,9.1829,`Stuttgart`],[49.4521,11.0767,`Nuremberg`,`Nürnberg`,`Nuernberg`],[47.999,7.8421,`Freiburg`,`Freiburg im Breisgau`],[48.2082,16.3738,`Vienna`,`Wien`],[47.3769,8.5417,`Zurich`,`Zürich`],[48.8566,2.3522,`Paris`],[51.5074,-.1278,`London`],[52.3676,4.9041,`Amsterdam`],[50.8503,4.3517,`Brussels`,`Bruxelles`,`Brussel`],[40.4168,-3.7038,`Madrid`],[41.3874,2.1686,`Barcelona`],[38.7223,-9.1393,`Lisbon`,`Lisboa`],[41.9028,12.4964,`Rome`,`Roma`],[45.4642,9.19,`Milan`,`Milano`,`Mailand`],[50.0755,14.4378,`Prague`,`Praha`,`Prag`],[52.2297,21.0122,`Warsaw`,`Warszawa`,`Warschau`],[55.6761,12.5683,`Copenhagen`,`København`,`Kopenhagen`],[59.3293,18.0686,`Stockholm`],[59.9139,10.7522,`Oslo`],[60.1699,24.9384,`Helsinki`],[53.3498,-6.2603,`Dublin`],[41.0082,28.9784,`Istanbul`],[37.9838,23.7275,`Athens`,`Athen`],[40.758,-73.9855,`New York`,`New York City`,`NYC`,`Manhattan`],[34.0522,-118.2437,`Los Angeles`,`LA`],[41.8781,-87.6298,`Chicago`],[37.7749,-122.4194,`San Francisco`,`SF`],[47.6062,-122.3321,`Seattle`],[42.3601,-71.0589,`Boston`],[38.9072,-77.0369,`Washington`,`Washington DC`],[25.7617,-80.1918,`Miami`],[43.6532,-79.3832,`Toronto`],[45.4215,-75.6972,`Ottawa`],[45.5017,-73.5673,`Montreal`,`Montréal`],[49.2827,-123.1207,`Vancouver`],[19.4326,-99.1332,`Mexico City`,`Ciudad de México`,`CDMX`],[-22.9068,-43.1729,`Rio de Janeiro`,`Rio`],[-23.5505,-46.6333,`São Paulo`,`Sao Paulo`],[-34.6037,-58.3816,`Buenos Aires`],[35.6812,139.7671,`Tokyo`],[34.6937,135.5023,`Osaka`],[37.5665,126.978,`Seoul`],[39.9042,116.4074,`Beijing`,`Peking`],[31.2304,121.4737,`Shanghai`],[22.2819,114.1582,`Hong Kong`,`Hongkong`],[1.2903,103.8519,`Singapore`,`Singapur`],[13.7563,100.5018,`Bangkok`],[18.9388,72.8354,`Mumbai`,`Bombay`],[28.6315,77.2167,`Delhi`,`New Delhi`],[25.2048,55.2708,`Dubai`],[30.0444,31.2357,`Cairo`,`Kairo`],[-33.9249,18.4241,`Cape Town`,`Kapstadt`],[-1.2864,36.8172,`Nairobi`],[-33.8688,151.2093,`Sydney`],[-37.8136,144.9631,`Melbourne`]],kC=OC.map(([e,t,n])=>({name:n,at:{lat:e,lon:t}})),AC=e=>e.normalize(`NFD`).replace(/\p{M}/gu,``).toLowerCase().replace(/[^a-z0-9]/g,``),jC=new Map;for(let[e,t,...n]of OC)for(let r of n)jC.set(AC(r),{at:{lat:e,lon:t},name:n[0]});function MC(e){let t=null,n=15;for(let[r,i,a]of OC){let o=Math.hypot((r-e.lat)*111,(i-e.lon)*111*Math.cos(e.lat*Math.PI/180));o<n&&([t,n]=[a,o])}return t}function NC(e){let t=e.replace(/^#/,``),n=t;try{n=decodeURIComponent(t)}catch{}return n.replace(/[_+]/g,` `).trim()}function PC(e){return jC.get(AC(e))??null}async function FC(e,t){let n=await fetch(e,{signal:AbortSignal.timeout(t)});if(!n.ok)throw Error(`HTTP ${n.status}`);return await n.json()}async function IC(e){try{let t=(await FC(`https://photon.komoot.io/reverse?lat=${e.lat.toFixed(3)}&lon=${e.lon.toFixed(3)}`,4e3)).features?.[0]?.properties;return t?.city??t?.town??t?.village??t?.name??null}catch{return null}}var LC=[`city`,`town`,`village`],RC=new Set([`state`,`province`,`region`,`county`,`district`,`municipality`,`city_block`,`village`,`hamlet`,`isolated_dwelling`,`locality`]),zC=(e,t)=>{let[n,r]=e.geometry.coordinates,[i,a]=t.geometry.coordinates;return Math.hypot((r-a)*111,(n-i)*111*Math.cos(r*Math.PI/180))};function BC(e){let t=e[0];if(!t)return null;let{osm_key:n,osm_value:r=``}=t.properties;if(n===`place`&&(r===`city`||r===`town`)||!(n===`boundary`||n===`place`&&RC.has(r)))return t;let i=e=>e!==t&&e.properties.osm_key===`place`&&LC.includes(e.properties.osm_value??``);for(let n of LC){let r=e.find(e=>i(e)&&e.properties.osm_value===n&&zC(e,t)<40);if(r)return r}return e.find(e=>i(e)&&e.properties.osm_value===`city`)??t}async function VC(e){let t=PC(e);if(t)return t;let n=!1;try{let t=await FC(`https://photon.komoot.io/api/?limit=8&lang=en&q=${encodeURIComponent(e)}`,6e3);n=!0;let r=BC(t.features??[]);if(r){let e=r.properties,t=e.street?`${e.street}${e.housenumber?` ${e.housenumber}`:``}`:``,n=[e.name,t,e.city,e.country].filter((e,t,n)=>e&&n.indexOf(e)===t).join(`, `);return{at:{lon:r.geometry.coordinates[0],lat:r.geometry.coordinates[1]},name:e.name,...n?{where:n}:{}}}}catch{}try{let t=await FC(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(e)}`,8e3);n=!0;let r=t[0];if(r&&Number.isFinite(Number(r.lat))&&Number.isFinite(Number(r.lon)))return{at:{lat:Number(r.lat),lon:Number(r.lon)},name:r.name||r.display_name?.split(`,`)[0],...r.display_name?{where:r.display_name}:{}}}catch{}return n?`none`:`silent`}export{uy as $,cb as A,tl as At,Hy as B,zb as C,$l as Ct,Nb as D,bu as Dt,Fb as E,ru as Et,Cb as F,Zv as G,ty as H,Eb as I,ny as J,hy as K,Sb as L,gb as M,Eo as Mt,Tb as N,Ji as Nt,Hb as O,nu as Ot,vb as P,py as Q,ab as R,Bb as S,Eu as St,Lb as T,tu as Tt,Gv as U,_y as V,gy as W,Jv as X,ly as Y,ey as Z,Gx as _,Hf as _t,NC as a,Lg as at,Vb as b,Su as bt,xC as c,yg as ct,PS as d,wg as dt,Yv as et,MS as f,_g as ft,Lx as g,Eg as gt,Rx as h,Tg as ht,IC as i,zg as it,xb as j,nl as jt,Pb as k,Sl as kt,fS as l,jg as lt,Fx as m,Dg as mt,VC as n,Xv as nt,DC as o,vg as ot,jS as p,Sg as pt,qv as q,MC as r,fy as rt,fC as s,gg as st,kC as t,iy as tt,pS as u,Og as ut,Ix as v,Cf as vt,Ib as w,Ql as wt,Rb as x,xu as xt,Ab as y,nd as yt,Uy as z};