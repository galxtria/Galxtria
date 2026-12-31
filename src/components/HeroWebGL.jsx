import { Canvas, useFrame } from '@react-three/fiber'
import { useRef } from 'react'
function Orb(){const ref=useRef(null);useFrame((state,delta)=>{if(ref.current){ref.current.rotation.x+=delta*.12;ref.current.rotation.y+=delta*.18;ref.current.rotation.z=Math.sin(state.clock.elapsedTime*.4)*.18}});return <mesh ref={ref} position={[0,0,-1]} scale={1.55}><torusKnotGeometry args={[.8,.22,120,16,2,3]}/><meshStandardMaterial color="#d8d8d8" roughness={.2} metalness={.8} wireframe/></mesh>}
export default function HeroWebGL(){return <div className="scene-webgl" aria-hidden><Canvas camera={{position:[0,0,5],fov:38}} dpr={[1,1.25]} gl={{antialias:false,powerPreference:'high-performance'}}><ambientLight intensity={.65}/><directionalLight position={[2,2,3]} intensity={2}/><Orb/></Canvas></div>}
