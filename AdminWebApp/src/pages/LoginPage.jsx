import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { motion } from 'framer-motion';
import { Mail, Lock, LogIn } from 'lucide-react';

const LoginPage = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { toast } = useToast();

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate login - replace with actual authentication logic
    // For now, allow any email ending with '@company.com' and any password
    if (email.endsWith('@company.com') && password) {
      toast({
        title: 'Login Successful!',
        description: 'Welcome to the dashboard.',
      });
      onLoginSuccess();
    } else if (!email.endsWith('@company.com')) {
      toast({
        title: 'Login Failed',
        description: 'Please use a valid company email address (e.g., user@company.com).',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Login Failed',
        description: 'Invalid email or password.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-primary via-teal-600 to-secondary p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
      >
        <Card className="w-full max-w-md shadow-2xl bg-card/90 backdrop-blur-lg border-primary/20">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-primary">
                <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
              </svg>
            </div>
            <CardTitle className="text-3xl font-bold text-primary">Admin Login</CardTitle>
            <CardDescription className="text-muted-foreground">
              Access your company's admin dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-foreground/80 font-semibold flex items-center">
                  <Mail className="mr-2 h-4 w-4 text-primary/70" /> Company Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-background border-primary/30 focus:border-primary"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password" className="text-foreground/80 font-semibold flex items-center">
                  <Lock className="mr-2 h-4 w-4 text-primary/70" /> Password
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-background border-primary/30 focus:border-primary"
                />
              </div>
              <Button type="submit" className="w-full bg-gradient-to-r from-primary to-teal-600 hover:from-primary/90 hover:to-teal-600/90 text-primary-foreground text-lg py-3 shadow-md transition-all duration-300 ease-in-out transform hover:scale-105">
                <LogIn className="mr-2 h-5 w-5" /> Login
              </Button>
            </form>
          </CardContent>
          <CardFooter className="text-center text-xs text-muted-foreground pt-4">
            <p>&copy; {new Date().getFullYear()} Your Company Name. All rights reserved.</p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
};

export default LoginPage;