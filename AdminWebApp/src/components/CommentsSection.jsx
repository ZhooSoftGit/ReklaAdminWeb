import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageSquare, Send } from 'lucide-react';

const CommentsSection = ({ comments = [], onAddComment }) => {
  const [newComment, setNewComment] = useState('');
  const [showAll, setShowAll] = useState(false);

  const handleAddComment = () => {
    if (newComment.trim()) {
      onAddComment(newComment);
      setNewComment('');
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    } catch (e) {
      return dateString;
    }
  };

  const commentsToDisplay = showAll ? [...comments].reverse() : [...comments].slice(-2).reverse();

  return (
    <Card className="mt-6 bg-secondary/30 shadow-inner">
      <CardHeader>
        <CardTitle className="flex items-center text-primary">
          <MessageSquare className="mr-2 h-6 w-6" /> Conversation Log
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4 max-h-72 overflow-y-auto pr-4 mb-4 rounded-lg border p-2 bg-background">
          {comments.length > 2 && (
            <div className="text-center mb-2">
              <Button variant="link" onClick={() => setShowAll(!showAll)} className="text-primary text-sm h-auto p-0">
                {showAll ? 'Show less' : `View ${comments.length - 2} older message(s)`}
              </Button>
            </div>
          )}
          {commentsToDisplay.length > 0 ? (
            commentsToDisplay.map((comment, index) => (
              <div key={index} className="flex items-start space-x-3">
                <Avatar className="h-9 w-9">
                  <AvatarFallback>{comment.author ? comment.author.substring(0, 2) : 'S'}</AvatarFallback>
                </Avatar>
                <div className="flex-1 bg-muted/50 p-3 rounded-lg border">
                  <div className="flex justify-between items-center mb-1">
                    <p className="font-semibold text-foreground">{comment.author}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(comment.date)}</p>
                  </div>
                  <p className="text-sm text-foreground/80 whitespace-pre-wrap">{comment.text}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-4">No comments yet.</p>
          )}
        </div>
        <div className="mt-4 space-y-2">
          <Label htmlFor="new-comment">Add a new comment</Label>
          <div className="flex space-x-2">
            <Textarea
              id="new-comment"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Type your comment here..."
              rows={2}
            />
            <Button onClick={handleAddComment} disabled={!newComment.trim()}>
              <Send className="h-4 w-4 md:mr-2" />
              <span className="hidden md:inline">Add</span>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommentsSection;