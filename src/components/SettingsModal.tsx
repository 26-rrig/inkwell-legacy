import { useState, useEffect } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { useAuthActions } from "@convex-dev/auth/react";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const settings = useQuery(api.settings.get);
  const updateSettings = useMutation(api.settings.update);
  const { signOut } = useAuthActions();
  
  const [textSize, setTextSize] = useState<"small" | "medium" | "large" | "extra-large">("medium");
  const [boldText, setBoldText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (settings) {
      setTextSize((settings.textSize as "small" | "medium" | "large" | "extra-large") || "medium");
      setBoldText(settings.boldText || false);
      setHighContrast(settings.highContrast || false);
      setReducedMotion(settings.reducedMotion || false);
    }
  }, [settings]);

  useEffect(() => {
    // Apply settings to document
    const root = document.documentElement;
    
    // Text size
    root.setAttribute('data-text-size', textSize);
    
    // Bold text
    if (boldText) {
      root.setAttribute('data-bold-text', 'true');
    } else {
      root.removeAttribute('data-bold-text');
    }
    
    // High contrast
    if (highContrast) {
      root.setAttribute('data-high-contrast', 'true');
    } else {
      root.removeAttribute('data-high-contrast');
    }
    
    // Reduced motion
    if (reducedMotion) {
      root.setAttribute('data-reduced-motion', 'true');
    } else {
      root.removeAttribute('data-reduced-motion');
    }
  }, [textSize, boldText, highContrast, reducedMotion]);

  const handleSave = async (setting: "textSize" | "boldText" | "highContrast" | "reducedMotion", value: string | boolean) => {
    try {
      await updateSettings({ [setting]: value });
      toast.success(`${setting.charAt(0).toUpperCase() + setting.slice(1)} updated successfully`);
    } catch {
      toast.error("Failed to update setting");
    }
  };

  const handleSignOut = async () => {
    if (confirm("Are you sure you want to sign out?")) {
      try {
        await signOut();
        toast.success("Successfully signed out");
        onClose();
      } catch {
        toast.error("Failed to sign out");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-semibold text-gray-900">Settings</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              aria-label="Close settings"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-8">
            {/* Accessibility Section */}
            <section>
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                </svg>
                Accessibility
              </h3>
              
              <div className="space-y-6">
                {/* Text Size */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Text Size
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {([
                      { value: "small", label: "Small" },
                      { value: "medium", label: "Medium" },
                      { value: "large", label: "Large" },
                      { value: "extra-large", label: "Extra Large" }
                    ] as const).map((option) => (
                      <button
                        key={option.value}
                        onClick={() => {
                          setTextSize(option.value);
                          void handleSave("textSize", option.value);
                        }}
                        className={`p-3 text-left border rounded-lg transition-colors ${
                          textSize === option.value
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                        aria-pressed={textSize === option.value}
                      >
                        <div className={`font-medium ${
                          option.value === "small" ? "text-sm" :
                          option.value === "medium" ? "text-base" :
                          option.value === "large" ? "text-lg" : "text-xl"
                        }`}>
                          {option.label}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          Sample text preview
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Bold Text Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Bold Text
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Make all text appear bolder for better readability
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const newValue = !boldText;
                      setBoldText(newValue);
                      void handleSave("boldText", newValue);
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      boldText ? "bg-blue-600" : "bg-gray-200"
                    }`}
                    role="switch"
                    aria-checked={boldText}
                    aria-label="Toggle bold text"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        boldText ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* High Contrast Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      High Contrast
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Increase contrast for better visibility
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const newValue = !highContrast;
                      setHighContrast(newValue);
                      void handleSave("highContrast", newValue);
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      highContrast ? "bg-blue-600" : "bg-gray-200"
                    }`}
                    role="switch"
                    aria-checked={highContrast}
                    aria-label="Toggle high contrast"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        highContrast ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

                {/* Reduced Motion Toggle */}
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      Reduced Motion
                    </label>
                    <p className="text-xs text-gray-500 mt-1">
                      Minimize animations and transitions
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      const newValue = !reducedMotion;
                      setReducedMotion(newValue);
                      void handleSave("reducedMotion", newValue);
                    }}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      reducedMotion ? "bg-blue-600" : "bg-gray-200"
                    }`}
                    role="switch"
                    aria-checked={reducedMotion}
                    aria-label="Toggle reduced motion"
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        reducedMotion ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>

              </div>
            </section>

            {/* Security Section */}
            <section className="border-t pt-8">
              <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Security & Privacy
              </h3>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <h4 className="font-medium text-blue-900 mb-1">PIN Protection</h4>
                    <p className="text-sm text-blue-700 mb-3">
                      You can add PIN protection to individual documents when creating or editing them. 
                      This adds an extra layer of security to your sensitive documents.
                    </p>
                    <p className="text-xs text-blue-600">
                      Look for the PIN option in the document creation modal or document settings.
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="flex flex-col gap-4 pt-6 border-t mt-8">
            <button
              onClick={() => {
                void handleSignOut();
              }}
              className="sign-out-button w-full px-6 py-3 text-white font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              aria-label="Sign out of your account"
            >
              <div className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </div>
            </button>
            
            <div className="flex justify-end">
              <button
                onClick={onClose}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
