🖼️ Custom File Picker UI Example for Beefree SDK
=================================================

This repository provides a working example of how to replace the Beefree SDK's built-in File Manager interface with your own **Custom File Picker UI**. This is essential for maintaining brand consistency and integrating seamlessly with your application's existing asset management system.

This demonstration is a **Frontend-Only** integration, making it easy to clone, run, and test without setting up any backend file storage (like AWS S3).

🌟 Overview
-----------

The `beefree-sdk-custom-file-picker-example` shows how to use the Beefree SDK's **`contentDialog.filePicker`** handler to intercept the file selection process. Instead of opening the default File Manager, the SDK calls a custom handler function that displays a mock asset library and returns a selected image URL.

### Key Concepts Demonstrated

-   **Custom UI Integration:** Replacing the default File Manager with a mock React modal UI.

-   **Secure V2 Auth:** Implementing the recommended secure token flow via a Node.js proxy server.

-   **Frontend Control:** Using the `resolve()` function to return the final asset URL back to the editor.

🚀 Getting Started
------------------

Follow these steps to clone and run the application on your local machine using **Vite** and **Node.js**.

### Prerequisites

-   **Node.js** (v14 or higher)

-   **npm** (used for package management and script execution)

-   **Beefree SDK Account** (Client ID and Client Secret required for the authentication proxy)

### ⬇️ Installation Guide

1.  **Clone the Repository and Install:**

    ```
    git clone [https://github.com/BeefreeSDK/beefree-sdk-custom-file-picker-example.git](https://github.com/BeefreeSDK/beefree-sdk-custom-file-picker-example.git)
    cd beefree-sdk-custom-file-picker-example
    npm install

    ```

2.  **Configure Credentials:**

    -   Rename the included `.env.example` file to **`.env`**.

    -   Open the new `.env` file and replace the placeholders with your actual credentials:

        ```
        BEE_CLIENT_ID='YOUR-CLIENT-ID'
        BEE_CLIENT_SECRET='YOUR-CLIENT-SECRET'

        ```

3.  **Run in Two Terminals:** This application requires both the secure proxy server (backend) and the React front-end to be running concurrently.

    **Terminal 1 (Proxy Server):**

    ```
    node proxy-server.js
    # The proxy server should start on http://localhost:3001

    ```

    **Terminal 2 (React App):**

    ```
    npm run dev
    # The frontend app will start on http://localhost:5173 (or similar port)

    ```

4.  **Access the App:** Open your web browser and navigate to the local development URL reported by Vite (e.g., `http://localhost:5173`).

🎨 Implementation Highlights
----------------------------

The customization is handled entirely within the `beeConfig` in `src/BeefreeEditor.tsx`.

### Custom File Picker Handler

The `handler` function intercepts the default File Manager opening event.

```
// src/BeefreeEditor.tsx (excerpt)

contentDialog: {
    filePicker: {
        handler: function(resolve, reject, args) {
            // 1. Store resolve/reject functions globally
            pickerControlRef.current = { resolve, reject };

            // 2. Display your custom React UI component
            setIsPickerVisible(true);

            // 3. (Optional) Check the 'args' parameter for context
            //    (e.g., mime types requested by the editor)
        }
    },
},

```

### Returning the Image URL

When the user clicks an image in the mock modal (`MockFilePickerUI`), the frontend calls the SDK-provided `resolve` function with the asset's public URL, and the editor seamlessly accepts the image.

```
// Function executed when an image is clicked in the custom modal
const handleImageSelect = (url: string) => {
    // CRITICAL: Call resolve() to send the selected URL back to Beefree SDK
    pickerControlRef.current.resolve({ url: url });
    setIsPickerVisible(false);
};

```

**Note on Security:** This demo uses a dedicated Node.js proxy (`proxy-server.js`) to protect your `BEE_CLIENT_SECRET`. Never expose your Client Secret in client-side code.
