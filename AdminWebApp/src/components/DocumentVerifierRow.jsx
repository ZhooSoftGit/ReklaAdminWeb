import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Eye, Check, ShieldCheck, Loader2 } from 'lucide-react';
import { verificationService } from '@/lib/services/verificationService';

const DocumentVerifierRow = ({ label, value, documentType, entityId, entityType }) => {
  const { toast } = useToast();
  const [isVerified, setIsVerified] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const checkStatus = async () => {
      const status = await verificationService.getVerificationStatus(entityType, entityId, documentType);
      if (status.verified) {
        setIsVerified(true);
      }
    };
    checkStatus();
  }, [entityType, entityId, documentType]);

  const handleView = () => {
    toast({
      title: `Viewing ${label}`,
      description: `Displaying document: ${value || 'Document not available.'}. (This is a placeholder view).`,
      duration: 5000,
    });
  };

  const handleVerify = async () => {
    if (!value) {
      toast({
        title: 'Verification Failed',
        description: `Cannot verify: ${label} is not provided.`,
        variant: 'destructive',
      });
      return;
    }

    setIsVerifying(true);
    try {
      const response = await verificationService.verifyDocument({
        entityType,
        entityId,
        documentType,
        documentName: value,
        verifiedBy: 'AdminUser',
      });
      if (response.success) {
        setIsVerified(true);
        toast({
          title: 'Verification Success',
          description: response.message,
          className: 'bg-green-100 text-green-800',
        });
      }
    } catch (error) {
      toast({
        title: 'Verification Error',
        description: `An error occurred while verifying ${label}.`,
        variant: 'destructive',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div>
      <label className="text-sm font-medium text-muted-foreground">{label}</label>
      <div className="mt-1 flex items-center space-x-2 rounded-md border border-input bg-background p-2">
        <span className="flex-grow truncate text-foreground">{value || 'Not Provided'}</span>
        {value && (
          <Button variant="ghost" size="icon" onClick={handleView} className="h-8 w-8 text-blue-500 hover:text-blue-600">
            <Eye className="h-4 w-4" />
          </Button>
        )}
        {isVerified ? (
          <div className="flex items-center text-green-600 font-medium text-sm px-2">
            <ShieldCheck className="h-4 w-4 mr-1" />
            Verified
          </div>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={handleVerify}
            disabled={isVerifying || !value}
            className="h-8"
          >
            {isVerifying ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <Check className="h-4 w-4 mr-1" />
                Verify
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
};

export default DocumentVerifierRow;