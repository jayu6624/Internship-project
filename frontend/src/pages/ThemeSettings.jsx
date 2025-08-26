import { motion } from 'framer-motion';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import Button from '../components/Button';

const ThemeSettings = () => {
  const { theme, toggleTheme } = useTheme();

  const themes = [
    {
      id: 'light',
      name: 'Light',
      description: 'Clean and bright interface',
      icon: Sun,
    },
    {
      id: 'dark',
      name: 'Dark',
      description: 'Easy on the eyes in low light',
      icon: Moon,
    },
    {
      id: 'system',
      name: 'System',
      description: 'Follows your device settings',
      icon: Monitor,
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Theme Settings</h1>
          <p className="text-muted-foreground">
            Customize the appearance of your app
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-6">Choose your theme</h2>
          
          <div className="space-y-4">
            {themes.map((themeOption) => {
              const Icon = themeOption.icon;
              const isActive = theme === themeOption.id;
              
              return (
                <motion.div
                  key={themeOption.id}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 cursor-pointer transition-colors ${
                    isActive
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => themeOption.id !== 'system' && toggleTheme()}
                >
                  <div className="flex items-center space-x-4">
                    <div className={`p-2 rounded-full ${
                      isActive ? 'bg-primary text-primary-foreground' : 'bg-muted'
                    }`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">
                        {themeOption.name}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {themeOption.description}
                      </p>
                    </div>
                  </div>
                  
                  {isActive && (
                    <div className="h-4 w-4 bg-primary rounded-full flex items-center justify-center">
                      <div className="h-2 w-2 bg-primary-foreground rounded-full"></div>
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <h3 className="font-medium text-foreground mb-2">Preview</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="h-8 w-8 bg-primary rounded-full"></div>
                <div className="flex-1">
                  <div className="h-3 bg-foreground/20 rounded w-24 mb-1"></div>
                  <div className="h-2 bg-foreground/10 rounded w-32"></div>
                </div>
              </div>
              <div className="h-32 bg-foreground/5 rounded-lg flex items-center justify-center">
                <p className="text-muted-foreground">Sample content area</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Additional Options</h2>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">High Contrast</h3>
                <p className="text-sm text-muted-foreground">
                  Increase contrast for better accessibility
                </p>
              </div>
              <input
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">Reduce Motion</h3>
                <p className="text-sm text-muted-foreground">
                  Minimize animations and transitions
                </p>
              </div>
              <input
                type="checkbox"
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded"
              />
            </div>
          </div>
        </div>

        <div className="text-center">
          <Button onClick={toggleTheme}>
            Switch to {theme === 'light' ? 'Dark' : 'Light'} Mode
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default ThemeSettings;