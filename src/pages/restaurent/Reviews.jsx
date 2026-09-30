import { useState } from 'react';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Rating from '@mui/material/Rating';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import useApi from 'hooks/useApi';
import { restaurantService, reviewService } from 'api/services/catalog';
import { useNotify } from 'contexts/NotifyContext';
import PageLoader from 'components/PageLoader';
import EmptyState from 'components/EmptyState';
import RatingStars from 'components/RatingStars';
import { timeAgo } from 'utils/format';

export default function RestaurantReviews() {
  const notify = useNotify();
  const { data: restaurant, loading: rLoading } = useApi(() => restaurantService.mine(), []);
  const { data: reviews, loading, mutate } = useApi(() => reviewService.list(restaurant.id), [restaurant?.id], { enabled: !!restaurant });
  const [replying, setReplying] = useState(null);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  if (rLoading || loading) return <PageLoader minHeight="60vh" />;

  const sendReply = async (review) => {
    setSaving(true);
    try {
      const updated = await reviewService.reply(review.id, text);
      mutate((list) => list.map((r) => (r.id === review.id ? updated : r)));
      setReplying(null);
      setText('');
    } catch (e) {
      notify.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack spacing={2}>
      <Stack direction="row" alignItems="center" spacing={2}>
        <Typography variant="h3">Reviews</Typography>
        <RatingStars value={restaurant.rating} count={restaurant.review_count} />
      </Stack>

      {!reviews?.length ? (
        <EmptyState icon="⭐" title="No reviews yet" description="Reviews from your customers will appear here." />
      ) : (
        <Stack spacing={1.5}>
          {reviews.map((r) => (
            <Paper key={r.id} variant="outlined" sx={{ p: 2 }}>
              <Stack direction="row" spacing={1.5}>
                <Avatar sx={{ bgcolor: 'primary.main' }}>{r.user_name?.[0] || '?'}</Avatar>
                <Box sx={{ flexGrow: 1 }}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography sx={{ fontWeight: 700 }}>{r.user_name}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {timeAgo(r.created_at)}
                    </Typography>
                  </Stack>
                  <Rating value={r.rating} size="small" readOnly />
                  <Typography variant="body2" sx={{ mt: 0.5 }}>
                    {r.comment}
                  </Typography>

                  {r.reply ? (
                    <Paper variant="outlined" sx={{ p: 1.5, mt: 1, bgcolor: 'grey.50' }}>
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        Your response
                      </Typography>
                      <Typography variant="body2">{r.reply}</Typography>
                    </Paper>
                  ) : replying === r.id ? (
                    <Stack spacing={1} sx={{ mt: 1 }}>
                      <TextField
                        size="small"
                        fullWidth
                        multiline
                        minRows={2}
                        placeholder="Write a response..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                      />
                      <Stack direction="row" spacing={1}>
                        <Button size="small" variant="contained" loading={saving} onClick={() => sendReply(r)}>
                          Send
                        </Button>
                        <Button size="small" color="inherit" onClick={() => setReplying(null)}>
                          Cancel
                        </Button>
                      </Stack>
                    </Stack>
                  ) : (
                    <Button
                      size="small"
                      sx={{ mt: 0.5, px: 0 }}
                      onClick={() => {
                        setReplying(r.id);
                        setText('');
                      }}
                    >
                      Reply
                    </Button>
                  )}
                </Box>
              </Stack>
            </Paper>
          ))}
        </Stack>
      )}
    </Stack>
  );
}
