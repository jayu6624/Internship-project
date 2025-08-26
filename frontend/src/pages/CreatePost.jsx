import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, Image, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { api, uploadToCloudinary } from '../utils/api';
import Button from '../components/Button';

const CreatePost = () => {
  const navigate = useNavigate();
  const [caption, setCaption] = useState('');
  const [media, setMedia] = useState(null);
  const [mediaPreview, setMediaPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setMedia(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeMedia = () => {
    setMedia(null);
    setMediaPreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caption.trim() && !media) {
      setError('Please add a caption or upload an image');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let mediaUrl = '';
      if (media) {
        mediaUrl = await uploadToCloudinary(media);
      }

      const postData = {
        caption: caption.trim(),
        mediaUrl,
      };

      await api.post('/posts/create', postData);
      navigate('/');
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8" style={{ backgroundColor: 'var(--background-color)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-8"
      >
        <div className="text-center">
          <h1 className="text-3xl font-bold" style={{ color: 'var(--text-color)' }}>Create Post</h1>
          <p className="text-sm" style={{ color: 'var(--text-color)' }}>
            Share something with your followers
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-300 px-4 py-3 rounded-xl backdrop-blur-sm">
              {error}
            </div>
          )}

          {/* Media Upload */}
          <div className="space-y-4">
            {!mediaPreview ? (
              <div className="border-2 border-dashed border-[var(--border-color)] bg-white/5 rounded-xl p-6 backdrop-blur-md">
                <div className="text-center">
                  <Image className="mx-auto h-12 w-12" style={{ color: 'var(--text-color)' }} />
                  <div className="space-y-2">
                    <p className="text-lg font-medium" style={{ color: 'var(--text-color)' }}>Upload a photo or video</p>
                    <p className="text-sm" style={{ color: 'var(--text-color)' }}>
                      Drag and drop or click to browse
                    </p>
                  </div>
                  <label
                    htmlFor="media"
                    className="mt-4 inline-flex items-center px-4 py-2 bg-[var(--accent-color)] text-white rounded-xl cursor-pointer hover:bg-[var(--accent-color)]/80 transition-colors"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Choose File
                  </label>
                  <input
                    id="media"
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>
            ) : (
              <div className="relative">
                <img
                  src={mediaPreview}
                  alt="Preview"
                  className="w-full max-h-96 object-cover rounded-xl"
                />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={removeMedia}
                  className="absolute top-2 right-2 bg-red-500/20 hover:bg-red-500/40 text-white rounded-full"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            )}
          </div>

          {/* Caption */}
          <div>
            <label htmlFor="caption" className="block text-sm font-medium" style={{ color: 'var(--text-color)' }}>
              Caption
            </label>
            <textarea
              id="caption"
              rows={4}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              className="flex w-full rounded-xl border border-[var(--border-color)] bg-white/5 px-3 py-2 text-sm text-[var(--text-color)] placeholder:text-[var(--text-color)]/50 focus:border-[var(--accent-color)] focus:ring-[var(--accent-color)]/20 transition-colors"
            />
          </div>

          {/* Actions */}
          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/')}
              className="flex-1 border-[var(--border-color)] text-[var(--text-color)] hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || (!caption.trim() && !media)}
              className="flex-1 bg-[var(--accent-color)] hover:bg-[var(--accent-color)]/80 text-white"
            >
              {loading ? 'Posting...' : 'Share Post'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default CreatePost;