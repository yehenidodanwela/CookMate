import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, Button, StyleSheet } from 'react-native';
import { getReviews, getAverageRating, addReview } from '../services/reviewService';
import { getStoredToken } from '../services/tokenStorage';

interface Review {
  rating: number;
  comment: string;
  [key: string]: any;
}

interface RecipeReviewsProps {
  recipeId: string;
}

const RecipeReviews: React.FC<RecipeReviewsProps> = ({ recipeId }) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [average, setAverage] = useState(0);
  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchReviews = async () => {
    try {
      const res = await getReviews(recipeId);
      setReviews(res.data.reviews || []);
      const avgRes = await getAverageRating(recipeId);
      setAverage(avgRes.data.average || 0);
    } catch (e) {
      setError('Failed to load reviews.');
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [recipeId]);

  const handleAddReview = async () => {
    setError('');
    setLoading(true);
    try {
      const token = await getStoredToken();
      if (!token) {
        setError('You must be logged in to review.');
        setLoading(false);
        return;
      }
      const numRating = parseInt(rating);
      if (isNaN(numRating) || numRating < 1 || numRating > 5) {
        setError('Rating must be 1-5.');
        setLoading(false);
        return;
      }
      await addReview(token, recipeId, numRating, comment);
      setRating('');
      setComment('');
      fetchReviews();
    } catch (e) {
      setError('Failed to add review.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Reviews</Text>
      <Text style={styles.average}>Average Rating: {average.toFixed(2)}</Text>
      <FlatList
        data={reviews}
        keyExtractor={(_, idx) => idx.toString()}
        renderItem={({ item }) => (
          <View style={styles.reviewItem}>
            <Text style={styles.rating}>Rating: {item.rating}</Text>
            <Text style={styles.comment}>{item.comment}</Text>
          </View>
        )}
        ListEmptyComponent={<Text>No reviews yet.</Text>}
      />
      <View style={styles.addReview}>
        <TextInput
          style={styles.input}
          placeholder="Rating (1-5)"
          value={rating}
          onChangeText={setRating}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Comment"
          value={comment}
          onChangeText={setComment}
        />
        <Button title={loading ? 'Submitting...' : 'Add Review'} onPress={handleAddReview} disabled={loading} />
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  heading: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  average: { fontSize: 16, marginBottom: 8 },
  reviewItem: { marginBottom: 12, padding: 8, backgroundColor: '#f5f5f5', borderRadius: 6 },
  rating: { fontWeight: 'bold' },
  comment: { marginTop: 2 },
  addReview: { marginTop: 16 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 4, padding: 8, marginBottom: 8 },
  error: { color: 'red', marginTop: 4 },
});

export default RecipeReviews;
