import { useEffect, useRef, useState } from 'react';

// NOTE: We do not import BeefreeSDK here to avoid compilation errors
// when the module is not fully resolved in the build environment.
// We assume it is loaded globally (e.g., via a script tag in index.html).

declare const BeefreeSDK: any; // Declare global variable for TypeScript compatibility

// Mock UI for the Custom File Picker Modal
// In a real application, this would be a complex modal component.
function MockFilePickerUI({ onSelect, onCancel }) {
    const images = [
        { url: "https://placehold.co/150x100/38a169/ffffff?text=Asset+1", name: "Grasslands.jpg" },
        { url: "https://placehold.co/150x100/5a67d8/ffffff?text=Asset+2", name: "Skyline.jpg" },
        { url: "https://placehold.co/150x100/ed8936/ffffff?text=Asset+3", name: "Sunrise.png" },
    ];

    return (
        <div style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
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
    // 1. State for the mock custom file picker UI
    const [isPickerVisible, setIsPickerVisible] = useState(false);
    // 2. State to hold the resolve/reject functions passed by the SDK
    const pickerControlRef = useRef<{ resolve: (value: { url: string }) => void, reject: () => void } | null>(null);

    // Function called when a mock image is selected
    const handleImageSelect = (url: string) => {
        if (pickerControlRef.current) {
            // CRITICAL STEP: Call the resolve function provided by the SDK with the file URL.
            pickerControlRef.current.resolve({ url: url });
            setIsPickerVisible(false);
        }
    };

    // Function called when the user cancels the picker
    const handleCancel = () => {
        if (pickerControlRef.current) {
            // CRITICAL STEP: Call the reject function to unblock the SDK editor.
            pickerControlRef.current.reject();
            setIsPickerVisible(false);
        }
    };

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
                // Return a structure that allows the rest of the function to handle the error gracefully
                return { json: () => ({ access_token: null }) };
            });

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
                        // resolve/reject are provided by the SDK to communicate the outcome.
                        handler: function(resolve, reject, args) {
                            console.log('Custom File Picker handler triggered!', args);

                            // 1. Store the SDK control functions
                            pickerControlRef.current = { resolve, reject };

                            // 2. Display our custom React UI
                            setIsPickerVisible(true);

                            // NOTE: We DO NOT call resolve/reject yet. We wait for the user to interact with our MockFilePickerUI.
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
            // We pass the token object directly to the constructor as V2 is assumed.
            const bee = new BeefreeSDK(token);
            bee.start(beeConfig, {});

        }

        initializeEditor();
    }, []);

    return (
        <div className="relative">
            {isPickerVisible && (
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
