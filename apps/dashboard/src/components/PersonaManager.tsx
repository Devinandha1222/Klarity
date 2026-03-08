'use client';

import { useState, useEffect } from 'react';
import { PrivacyPersona } from '@klarity/types';
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';

export default function PersonaManager() {
  const [personas, setPersonas] = useState<PrivacyPersona[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  
  useEffect(() => {
    loadPersonas();
  }, []);
  
  async function loadPersonas() {
    try {
      // TODO: Get actual user ID from auth
      const userId = 'demo-user';
      const response = await axios.get(`${API_BASE_URL}/personas/${userId}`);
      setPersonas(response.data);
    } catch (error) {
      console.error('Failed to load personas:', error);
    } finally {
      setLoading(false);
    }
  }
  
  if (loading) {
    return <div className="text-center py-12">Loading personas...</div>;
  }
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Privacy Personas</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Create Persona
        </button>
      </div>
      
      {personas.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600 mb-4">No personas created yet</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Create Your First Persona
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {personas.map((persona) => (
            <div key={persona.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold">{persona.name}</h3>
                  {persona.isDefault && (
                    <span className="inline-block mt-2 px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      Default
                    </span>
                  )}
                </div>
              </div>
              
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Data Sharing</p>
                  <p className="font-medium capitalize">{persona.preferences.dataSharing}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Data Retention</p>
                  <p className="font-medium capitalize">{persona.preferences.dataRetention}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tracking</p>
                  <p className="font-medium capitalize">{persona.preferences.tracking}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Third Party Sharing</p>
                  <p className="font-medium">{persona.preferences.thirdPartySharing ? 'Allowed' : 'Blocked'}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
