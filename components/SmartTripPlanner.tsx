import React, { useState, useContext } from 'react';
import { DataContext } from '../context/DataContext';
import { suggestTrip } from '../services/geminiService';
import { Wand2, Loader2, AlertTriangle, Car as CarIcon } from 'lucide-react';
import { CarType } from '../types';

interface Suggestion {
  recommendedCarType: CarType;
  tripDescription: string;
}

const SmartTripPlanner: React.FC = () => {
  const [destination, setDestination] = useState('');
  const [days, setDays] = useState('');
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const context = useContext(DataContext);
  if (!context) return null;
  const { cars } = context;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuggestion(null);
    if (!destination || !days) {
      setError('Please enter a destination and number of days.');
      return;
    }
    setLoading(true);
    try {
      // FIX: Explicitly specify the type for the Set to fix a TypeScript inference issue.
      const availableCarTypes: CarType[] = [...new Set<CarType>(cars.filter(c => c.isAvailable).map(c => c.type))];
      if(availableCarTypes.length === 0) {
        setError('No car types are currently available to suggest from.');
        setLoading(false);
        return;
      }
      const resultJson = await suggestTrip(destination, days, availableCarTypes);
      const parsedResult: Suggestion = JSON.parse(resultJson);
      setSuggestion(parsedResult);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };
  
  const recommendedCarImage = suggestion ? cars.find(c => c.type === suggestion.recommendedCarType)?.imageUrl : null;

  return (
    <section className="py-16 bg-brand-secondary rounded-lg">
      <div className="container mx-auto px-4 text-center">
        <Wand2 className="h-12 w-12 mx-auto text-brand-accent mb-4" />
        <h2 className="text-4xl font-extrabold text-white">Smart Trip Planner</h2>
        <p className="mt-4 max-w-2xl mx-auto text-brand-light">
          Not sure what to drive? Tell us about your trip and our AI will suggest the perfect car and itinerary.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 max-w-xl mx-auto flex flex-col sm:flex-row gap-4">
          <input 
            type="text"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            placeholder="Enter your destination"
            className="flex-grow bg-brand-primary border border-brand-accent p-3 rounded-md text-white outline-none focus:ring-2 focus:ring-brand-light"
          />
          <input 
            type="number"
            value={days}
            onChange={e => setDays(e.target.value)}
            placeholder="No. of days"
            className="w-full sm:w-32 bg-brand-primary border border-brand-accent p-3 rounded-md text-white outline-none focus:ring-2 focus:ring-brand-light"
          />
          <button type="submit" disabled={loading} className="bg-brand-accent text-white font-bold py-3 px-6 rounded-lg hover:bg-brand-light hover:text-brand-primary transition-colors flex items-center justify-center disabled:bg-gray-500">
            {loading ? <Loader2 className="animate-spin" /> : 'Suggest'}
          </button>
        </form>

        {error && (
          <div className="mt-6 max-w-xl mx-auto bg-red-900/50 border border-red-500 text-red-300 p-3 rounded-md flex items-center">
            <AlertTriangle className="w-5 h-5 mr-3" />
            {error}
          </div>
        )}

        {suggestion && (
          <div className="mt-10 max-w-3xl mx-auto text-left bg-brand-primary p-6 rounded-lg animate-fade-in-up">
            <h3 className="text-2xl font-bold text-white mb-4">Your AI-Powered Suggestion:</h3>
            <div className="md:flex md:space-x-6">
                {recommendedCarImage && <img src={recommendedCarImage} alt={suggestion.recommendedCarType} className="w-full md:w-1/3 h-48 object-cover rounded-lg mb-4 md:mb-0"/>}
                <div className="flex-grow">
                    <p className="text-brand-light flex items-center mb-2"><CarIcon className="w-5 h-5 mr-2 text-brand-accent"/> Recommended Car Type:</p>
                    <p className="text-xl font-semibold text-white mb-4">{suggestion.recommendedCarType}</p>
                    <p className="text-brand-light">Trip Idea:</p>
                    <p className="text-white">{suggestion.tripDescription}</p>
                </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default SmartTripPlanner;