import Gallery, { ArtworkCanvas } from "./Gallery";
import React, { Suspense, useState, useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stage, Text} from '@react-three/drei';
import { BrowserRouter, Routes, Route, Link } from "react-router-dom";
import Upload from "./Upload.jsx";
import { supabase } from "./supabase";
import { getArtworkLoadErrorMessage, getImages } from "./Artwork.jsx";
import envelopeIcon from "./envelope-fill.svg";
import { getDisplayedArtworks } from "./sampleArtworks.js";
import toast from "react-hot-toast";

export function getOnly2DArtworks(artworks){
  return artworks.filter(artwork =>
    artwork.gallery_type === "2D" || artwork.gallery_type === "both"
  );
}

export function getOnly3DArtworks(artworks){
  return artworks.filter(artwork =>
    artwork.gallery_type === "3D" || artwork.gallery_type === "both"
  );
}

function getWallArtworkLayout(index) {
  const row = Math.floor(index / 5);
  const indexInRow = index % 5;

  const spacing = 1.3;

  return {
    alongWall: (indexInRow - 2) * spacing,
    y: 2.38 - row * 1,
    width: 1,
    height: 0.85,
  };
}

export function getBoundedTranslation(targetPosition, cameraPosition, min, max) {
  const minTranslation = Math.max(min - targetPosition, min - cameraPosition);
  const maxTranslation = Math.min(max - targetPosition, max - cameraPosition);
  return Math.max(minTranslation, Math.min(maxTranslation, 0));
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Gallery error:", error, errorInfo);
    toast.error(this.props.message, { duration: 5000 });
  }

  render() {
    if (this.state.hasError) {
      return null;
    }

    return this.props.children;
  }
}

function BoundedOrbitControls({ enabled }) {
  const controlsRef = useRef(null);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls || !controls.enabled) return;

    const target = controls.target;
    const cameraPosition = controls.object.position;
    const deltaX = getBoundedTranslation(target.x, cameraPosition.x, -3.8, 3.8);
    const deltaY = getBoundedTranslation(target.y, cameraPosition.y, 0.25, 3.75);
    const deltaZ = getBoundedTranslation(target.z, cameraPosition.z, -4.35, 4.35);

    if (deltaX || deltaY || deltaZ) {
      target.x += deltaX;
      target.y += deltaY;
      target.z += deltaZ;
      cameraPosition.x += deltaX;
      cameraPosition.y += deltaY;
      cameraPosition.z += deltaZ;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={enabled}
      target={[-3, 1, -3]}
      minDistance={4}
      maxDistance={8.6}
      minAzimuthAngle={Math.PI / 9}
      maxAzimuthAngle={Math.PI / 3}
      minPolarAngle={(5 * Math.PI) / 12}
      maxPolarAngle={Math.PI / 2}
    />
  );
}

const App = () => {
  return (
      <BrowserRouter>
        <Routes>
          <Route path="/upload" element={<Upload />}/>
          <Route path="/" element={<Home />}/>
        </Routes>
      </BrowserRouter>
  );
}

const Home = () => {
  
  const [controlsEnabled, setControlsEnabled] =  useState(true);
  const [showContactConfirmation, setShowContactConfirmation] = useState(false);
  const [selectedArtwork, setSelectedArtwork] = useState(null);
  const [images, setImages] = useState([])
  const [loadErrorMessage, setLoadErrorMessage] = useState(null)
  const [isLoadingImages, setIsLoadingImages] = useState(true)
  const databaseUnavailable = loadErrorMessage !== null
  const displayedArtworks = getDisplayedArtworks(images, databaseUnavailable)
  const showingSampleArtworks = databaseUnavailable && images.length === 0
  const threeDArtworks = getOnly3DArtworks(displayedArtworks);
  const frontWallArtworks = threeDArtworks.filter((_, index) => index % 2 === 0);
  const leftWallArtworks = threeDArtworks.filter((_, index) => index % 2 === 1);

  useEffect(() => {
      loadImages()
    }, [])
  
    async function loadImages() {
      setIsLoadingImages(true)
      try {
        const data = await getImages()
        setImages(data);
        setLoadErrorMessage(null)
      } catch (error) {
        const message = getArtworkLoadErrorMessage(error)
        setLoadErrorMessage(message)
        toast.error(message)
      } finally {
        setIsLoadingImages(false)
      }
    }

    const displayValue = (value) => {
      if(
        value === null ||
        value === undefined ||
        value === "$null" ||
        value === "" ||
        value === " "
      ) {
        return "n/a";
      }

        return value;
      }

  return (
    <div>
      <div  style={{ width: '100%', height: '85vh' }}>
        <div className="navigation">
          <Link className="navigation-button rounded-[20px]" to="upload" style={{background:'#b6bfc1', color:'#111314'}}>
              Upload
          </Link>
        </div>

        {databaseUnavailable && (
          <div role="alert" className="fixed left-4 top-4 z-20 max-w-sm rounded-[20px] bg-[#111314] p-4 text-white">
            <p>
              {loadErrorMessage} {showingSampleArtworks
                ? "Showing sample artwork for demonstration only."
                : "Showing the artwork already loaded."}
            </p>
            <button
              type="button"
              className="button-hover mt-3 rounded-[20px] border px-3 py-1"
              onClick={loadImages}
              disabled={isLoadingImages}
            >
              {isLoadingImages ? "Retrying..." : "Retry connection"}
            </button>
          </div>
        )}
<ErrorBoundary message="The 3D gallery could not load. Please refresh the page and try again.">
        <Canvas className="button-hover"
          camera={{ position: [3, 1.5, 3], fov: 39.6, zoom: .6}}
          onPointerMissed={() => {
            setSelectedArtwork(null);
            setControlsEnabled(true);
          }}
        >
          <ErrorBoundary message="The zoom controls are unavailable. Please try again later.">
            <BoundedOrbitControls enabled={controlsEnabled} />
          </ErrorBoundary>

          <Suspense fallback={null}>
            <Stage
              adjustCamera={false}
              center={{ disable: true }}
              environment="city"
              intensity={0.25}
            >
              <Gallery />
              {frontWallArtworks.map((artwork, index) => {
                const layout = getWallArtworkLayout(index);
                const imageUrl = artwork.image_url || supabase.storage
                  .from('artworks')
                  .getPublicUrl(artwork.png_path).data.publicUrl;

                return (
                  <ArtworkCanvas
                    key={artwork.id}
                    artwork={artwork}
                    imageUrl={imageUrl}
                    position={[layout.alongWall + 0.24, layout.y, -4.16]}
                    width={layout.width}
                    height={layout.height}
                    onSelect={(selected) => {
                      setSelectedArtwork(selected);
                      setControlsEnabled(false);
                    }}
                  />
                );
              })}
              {leftWallArtworks.map((artwork, index) => {
                const layout = getWallArtworkLayout(index);
                const imageUrl = artwork.image_url || supabase.storage
                  .from('artworks')
                  .getPublicUrl(artwork.png_path).data.publicUrl;

                return (
                  <group
                    key={artwork.id}
                    position={[-3.46, layout.y, layout.alongWall - .4]}
                    rotation={[0, Math.PI / 2, 0]}
                  >
                    <ArtworkCanvas
                      artwork={artwork}
                      imageUrl={imageUrl}
                      position={[0, 0, 0]}
                      width={layout.width}
                      height={layout.height}
                      onSelect={(selected) => {
                        setSelectedArtwork(selected);
                        setControlsEnabled(false);
                      }}
                    />
                  </group>
                );
              })}

              {!databaseUnavailable && !isLoadingImages && images.length === 0 && (
                <Text color="#f15a30" fontSize={0.2} position={[0,2.0,0]} rotation={[0,.75,0]}>
                Controls Enabled: Zooming, Shift + Right Click to move positioning</Text>
              )}

            {!databaseUnavailable && !isLoadingImages && images.length === 0 && (
            <Text color="#f15a30" fontSize={0.2} position={[0,1.7,0]} rotation={[0,.75,0]}>
              To begin uploading go into the upload page using the button in the top left
            </Text>
       

        )}
        
            </Stage>
          </Suspense>
        </Canvas>
        </ErrorBoundary>
      {selectedArtwork && (
        <div
          className="fixed inset-0 z-10 grid place-items-center bg-black/70 p-4 button-hover"
          onClick={() => {
            setSelectedArtwork(null);
            setControlsEnabled(true);
          }}
        >
          <div
            className="smooth-load relative grid max-h-[85vh] w-[calc(100vw-2rem)] max-w-[1100px] grid-cols-1 items-center justify-items-center gap-6 overflow-y-auto p-6 text-[#111314] button-default md:grid-cols-[minmax(0,1fr)_320px] md:overflow-y-visible"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="absolute right-2 top-2 z-10 h-7 w-7 rounded-[20px] font-extrabold button-hover"
              onClick={() => {
                setSelectedArtwork(null);
                setControlsEnabled(true);
              }}
              style={{position:'absolute', right:'8px', top:'8px', background:'#b6bfc170'}}
            >
              x
            </button>
            <img
              className="max-h-[45vh] w-full max-w-full object-contain button-default md:max-h-[70vh] md:max-w-[50vw]"
              src={selectedArtwork.image_url || supabase.storage.from('artworks').getPublicUrl(selectedArtwork.png_path).data.publicUrl}
              alt={selectedArtwork.png_name}
            />
            <div className="flex w-full shrink-0 flex-col gap-3 break-words rounded-[20px] px-6 py-10 text-base button-default md:w-[320px]" style={{background:'#b6bfc1'}}>
              {selectedArtwork.procreate_data ? (
                <>
                  <p>Title: {displayValue(selectedArtwork.procreate_data.artwork_name)}</p>
                  <p>Canvas Size: {displayValue(selectedArtwork.procreate_data.width)} x {displayValue(selectedArtwork.procreate_data.height)}</p>
                  <p>DPI: {displayValue(selectedArtwork.procreate_data.dpi)}</p>
                  <p>Strokes: {displayValue(selectedArtwork.procreate_data.stroke_count)}</p>
                  <p>Time: {displayValue(selectedArtwork.procreate_data.tracked_time)}</p>
                </>
              )
            :
            (
                  <h2 className=" flex items-center justify-center text-[16px]"> No canvas information</h2>
            )}
            </div>
          </div>
        </div>
      )}


        <div className="flex justify-center">
          <h1 className="text text-4xl font-extrabold absolute mt-25">
              2D Overview
          </h1>
        </div>

        <div className="min-h-screen w-full pt-50 text-white flex flex-col items-center justify-center background px-50" style={{overflowX: 'hidden'}}>
          
          
          <ul className='mt-6 grid w-full grid-cols-3 justify-items-center gap-20 gap-y-20'>
                    {getOnly2DArtworks(displayedArtworks)
                    .map(artworks => {
                      const imageUrl = artworks.image_url || supabase.storage
                        .from('artworks')
                        .getPublicUrl(artworks.png_path).data.publicUrl
                       
                      const extractedInfo = artworks.procreate_data

                      
                    return (
                      <li key={artworks.id} className='relative'>
          
                        <div className='flex flex-col items-center'>
                        <img src={imageUrl} alt={artworks.png_name} className='w-90'></img>
                        
                        </div>
                        {
                        <div className='font-medium text-[18px]' >
                            
                            {extractedInfo ? (
                              <div className='py-5 mt-7 flex items-center justify-center' style={{background:'#b6bfc1'}}>
                              <div className='py-10 px-18 ' style={{background:'#111314'}}>
                                <p className="flex items-center justify-center text-[24px] pb-5">{displayValue(extractedInfo.artwork_name)}</p>
                                <p>Canvas Size: {displayValue(extractedInfo.width)} x {displayValue(extractedInfo.height)}</p>
                                <p>DPI: {displayValue(extractedInfo.dpi)}</p>
                                <p>Strokes: {displayValue(extractedInfo.stroke_count)}</p>
                                <p>Time: {displayValue(extractedInfo.tracked_time)}</p>
                              </div>
                              </div>
                            )
                            :
                            (
                              <h2 className="pt-5 flex items-center justify-center text-[16px]"> No canvas information</h2>
                            )}
                            
                          </div> }
                      </li>
                    )
                  })}

                  
                  </ul>

                  {!databaseUnavailable && !isLoadingImages && images.length === 0 && (
                  <div>
                      <h2 className='text-center text-[20px] warning'>
                        To begin uploading go into the upload page using the button in the top left
                      </h2>
                  </div>

                  )}
           
        </div>

        <div className="px-4 py-20 pt-50 font-medium sm:px-8 lg:px-12" style={{background:'#111314'}}>
          <div className='mx-auto grid w-full max-w-3xl place-items-center rounded-[20px] py-20' style={{background:'#b6bfc1'}}>
                  <h2 className="text-[28px] font-black" >Contact Me!</h2>
                  <h2 className="pt-10">G-Mail:</h2>
                  <button
                    type="button"
                    onClick={() => setShowContactConfirmation(true)}
                    aria-label="Contact me by email"
                  >
                    <img className="w-15 button-hover" src={envelopeIcon} alt="Email me"/>
                  </button>
          </div>

                 {showContactConfirmation && (
                    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
                      <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="contact-confirmation-title"
                        className="w-full max-w-md rounded-[20px] bg-[#b6bfc1] p-6 text-[#111314]"
                      >
                        <h2
                          id="contact-confirmation-title"
                          className="text-xl font-bold"
                        >
                          Open your email app?
                        </h2>

                        <p className="mt-3">
                          Would you like to open your email app to contact me?
                        </p>

                        <div className="mt-6 flex justify-end gap-3">
                          <button
                            type="button"
                            className="rounded-[20px] border border-[#111314] px-4 py-2 button-hover"
                            onClick={() => setShowContactConfirmation(false)}
                          >
                            Cancel
                          </button>

                          <button
                            type="button"
                            className="rounded-[20px] bg-[#111314] px-4 py-2 text-white button-hover"
                            onClick={() => {
                              setShowContactConfirmation(false);

                                toast.error(
                                  "If your email app did not open, your browser may have blocked the request. Please email jspencer0709@gmail.com directly.",
                                  { duration: 5000 }
                                );

                              window.location.href = "mailto:jspencer0709@gmail.com";
                            }}
                          >
                            Yes, continue
                          </button>
                        </div>
                      </div>
                    </div>
                  )} 
        </div>
        </div>
      </div>
  );
}

export default App