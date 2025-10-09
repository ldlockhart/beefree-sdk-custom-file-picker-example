import React, { useEffect, useRef, useState, useCallback } from 'react';

// NOTE on Global Access: This practice (using declare const) is necessary for
// environments that load the SDK via a <script> tag but is a common anti-pattern
// for pure React/Vite development. We keep it here to reflect the original setup,
// but for a pure modular build, the package should be imported directly.
declare const BeefreeSDK: any;

// Mock UI for the Custom File Picker Modal
// Props must be typed in TypeScript for best practice.
interface MockFilePickerProps {
    onSelect: (url: string) => void;
    onCancel: () => void;
}

function MockFilePickerUI({ onSelect, onCancel }: MockFilePickerProps) {
    const images = [
        { url: "https://placehold.co/150x100/38a169/ffffff?text=Asset+1", name: "Grasslands.jpg" },
        { url: "https://placehold.co/150x100/5a67d8/ffffff?text=Asset+2", name: "Skyline.jpg" },
        { url: "https://placehold.co/150x100/ed8936/ffffff?text=Asset+3", name: "Sunrise.png" },
    ];

    return (
        <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%', // Corrected: 'left' property was missing.
            transform: 'translate(-50%, -50%)',
            zIndex: 1000,
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
            maxWidth: '90%',
            border: '2px solid #5a67d8'
        }}>
            <h2 className="text-xl font-bold mb-4">🖼️ Custom Asset Library (Mock UI)</h2>
            <p className="text-sm text-gray-600 mb-4">This simulates your internal asset picker replacing the default Beefree File Manager.</p>
            <div className="flex gap-4 mb-6 justify-center">
                {images.map((img, index) => (
                    <div
                        key={index}
                        onClick={() => onSelect(img.url)}
                        className="p-2 border border-gray-200 rounded-lg cursor-pointer hover:bg-indigo-50 transition duration-150"
                    >
                        <img src={img.url} alt={img.name} className="rounded-md" />
                        <p className="text-xs mt-1 text-center font-medium">{img.name}</p>
                    </div>
                ))}
            </div>
            <button
                onClick={onCancel}
                className="w-full py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition duration-150"
            >
                Cancel Selection
            </button>
        </div>
    );
}

export default function BeefreeEditor() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [isPickerVisible, setIsPickerVisible] = useState(false);

    // Type definition for the SDK control functions
    interface PickerControls {
        resolve: (value: { url: string }) => void;
        reject: () => void;
    }
    const pickerControlRef = useRef<PickerControls | null>(null);

    // --- Best Practice: Wrap event handlers in useCallback ---
    // This improves performance and prevents unnecessary re-renders in child components.
    const handleImageSelect = useCallback((url: string) => {
        if (pickerControlRef.current) {
            pickerControlRef.current.resolve({ url: url });
            setIsPickerVisible(false);
        }
    }, []);

    const handleCancel = useCallback(() => {
        if (pickerControlRef.current) {
            pickerControlRef.current.reject();
            setIsPickerVisible(false);
        }
    }, []);

    useEffect(() => {
        async function initializeEditor() {
            // Check if BeefreeSDK global object is available
            if (typeof BeefreeSDK === 'undefined') {
                console.error("Beefree SDK not loaded. Ensure it's included via a script tag in index.html.");
                return;
            }

            // Securely fetch the token from the backend proxy
            const response = await fetch('http://localhost:3001/proxy/bee-auth', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uid: 'custom-file-picker-demo' })
            }).catch(e => {
                console.error("Failed to fetch token. Ensure proxy-server.js is running!", e);
                // Return a structured object for graceful error handling
                return { json: () => ({ access_token: null }) } as Response;
            });

            // Ensure response is valid before calling json()
            if (!(response instanceof Response) || response.status !== 200) {
                 console.error("Initialization Failed: Proxy server did not return a 200 OK response.");
                 return;
            }

            const token = await response.json();

            if (!token.access_token) {
                console.error("Initialization Failed: Could not retrieve a valid access token.");
                return;
            }

            // Beefree SDK configuration
            const beeConfig = {
                container: 'beefree-react-demo',
                language: 'en-US',

                // --- CUSTOM FILE PICKER CONFIGURATION ---
                contentDialog: {
                    filePicker: {
                        // The handler intercepts the click on 'Browse' and gives us control.
                        handler: function(resolve: (value: { url: string }) => void, reject: () => void) {
                            console.log('Custom File Picker handler triggered!');

                            // 1. Store the SDK control functions
                            pickerControlRef.current = { resolve, reject };

                            // 2. Display our custom React UI
                            setIsPickerVisible(true);

                            // NOTE: The handler function MUST use the external resolve/reject
                            // provided by the SDK to communicate the selected file.
                        }
                    },
                },
                // --- END CUSTOM FILE PICKER CONFIGURATION ---

                onSave: (pageJson: string, pageHtml: string) => {
                    console.log('Saved!', { pageJson, pageHtml });
                },
                onError: (error: unknown) => {
                    console.error('Error:', error);
                }
            };

            // Initialize the editor
            if (containerRef.current) {
                 const bee = new BeefreeSDK(token);
                 bee.start(beeConfig, {});
            }
        }

        initializeEditor();
    }, []);

    return (
        <div className="relative">
            {isPickerVisible && (
                // Pass handlers down to the mock UI component
                <MockFilePickerUI
                    onSelect={handleImageSelect}
                    onCancel={handleCancel}
                />
            )}
            <div
                id="beefree-react-demo"
                ref={containerRef}
                className="w-full"
                style={{
                    height: '800px',
                    margin: '20px auto',
                    border: '1px solid #ddd',
                    borderRadius: '8px'
                }}
            />
        </div>
    );
}
