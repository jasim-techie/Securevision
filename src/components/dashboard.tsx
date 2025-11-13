"use client";

import { useState, useRef, type ChangeEvent, type DragEvent } from 'react';
import { FileUp, Video, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { analyzeVideo } from '@/lib/actions';
import type { AnalysisResult } from '@/lib/types';
import { RiskIndicator } from './risk-indicator';
import { Skeleton } from './ui/skeleton';

export default function Dashboard() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFile = (file: File | undefined) => {
    if (file && file.type.startsWith('video/')) {
      setVideoFile(file);
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      setAnalysisResult(null);
      setError(null);
    } else {
      setError('Please select a valid video file.');
      toast({
        title: 'Invalid File Type',
        description: 'Please upload a valid video file.',
        variant: 'destructive',
      });
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFile(e.target.files?.[0]);
  };
  
  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleAnalyze = async () => {
    if (!videoFile) return;

    setIsLoading(true);
    setError(null);
    setAnalysisResult(null);

    const reader = new FileReader();

    reader.onload = async () => {
      try {
        const videoDataUri = reader.result as string;
        const result = await analyzeVideo(videoDataUri);
        setAnalysisResult(result);

        if (result.riskLevel === 'high') {
          toast({
            title: 'High Risk Anomaly Detected',
            description: result.riskReasoning,
            variant: 'destructive',
            duration: 9000,
          });
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
        setError(errorMessage);
        toast({
          title: 'Analysis Failed',
          description: errorMessage,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    reader.onerror = () => {
      setError('Could not read file.');
      toast({
        title: 'File Read Error',
        description: 'Failed to read the video file.',
        variant: 'destructive',
      });
      setIsLoading(false);
    };

    reader.readAsDataURL(videoFile);
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Video /> Video Feed</CardTitle>
              <CardDescription>Upload a video to analyze for anomalies.</CardDescription>
            </CardHeader>
            <CardContent>
              {videoUrl ? (
                <div className="space-y-4">
                  <div className="aspect-video w-full rounded-md overflow-hidden bg-black/90 shadow-inner">
                    <video key={videoUrl} controls src={videoUrl} className="w-full h-full object-contain" />
                  </div>
                  <div className="flex flex-wrap gap-2 justify-between items-center">
                     <Button variant="outline" onClick={triggerFileInput}>
                      <FileUp className="mr-2 h-4 w-4"/>
                      Change Video
                    </Button>
                    <Button onClick={handleAnalyze} disabled={isLoading} size="lg">
                      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      {isLoading ? 'Analyzing...' : 'Analyze Video'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-border rounded-lg text-center cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={triggerFileInput}
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                >
                  <FileUp className="h-12 w-12 text-muted-foreground" />
                  <p className="mt-4 text-lg font-semibold">Upload a video</p>
                  <p className="text-sm text-muted-foreground">Click to browse or drag and drop</p>
                </div>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Analysis Results</CardTitle>
               <CardDescription>AI-generated insights and risk assessment.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
               {error && (
                <div className="flex items-center gap-2 text-destructive p-3 bg-destructive/10 rounded-md">
                  <AlertTriangle className="h-5 w-5"/>
                  <p className="text-sm font-medium">{error}</p>
                </div>
               )}
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground tracking-wider uppercase">Risk Level</h3>
                {isLoading ? <Skeleton className="h-8 w-32" /> : <RiskIndicator level={analysisResult?.riskLevel ?? null} />}
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground tracking-wider uppercase">Insight</h3>
                {isLoading ? <Skeleton className="h-10 w-full" /> : 
                  <p className="text-lg italic text-foreground/90">"{analysisResult?.insight ?? 'Awaiting analysis.'}"</p>
                }
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-medium text-muted-foreground tracking-wider uppercase">Reasoning</h3>
                {isLoading ? <Skeleton className="h-12 w-full" /> : 
                  <p className="text-sm text-muted-foreground">{analysisResult?.riskReasoning ?? 'Analysis will provide reasoning for the assessed risk level.'}</p>
                }
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
