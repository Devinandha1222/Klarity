'use client';

import { useState, useEffect } from 'react';
import { ConnectedService } from '@klarity/types';

export default function ServiceList() {
  const [services, setServices] = useState<ConnectedService[]>([]);
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // TODO: Load services from API
    setLoading(false);
  }, []);
  
  function toggleService(serviceId: string) {
    const newSelected = new Set(selectedServices);
    if (newSelected.has(serviceId)) {
      newSelected.delete(serviceId);
    } else {
      newSelected.add(serviceId);
    }
    setSelectedServices(newSelected);
  }
  
  async function handleBulkAction(action: 'delete' | 'opt_out') {
    if (selectedServices.size === 0) return;
    
    // TODO: Implement bulk action API call
    console.log(`Performing ${action} on`, Array.from(selectedServices));
  }
  
  if (loading) {
    return <div className="text-center py-12">Loading services...</div>;
  }
  
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Connected Services</h2>
        {selectedServices.size > 0 && (
          <div className="flex gap-2">
            <button
              onClick={() => handleBulkAction('opt_out')}
              className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
            >
              Opt Out ({selectedServices.size})
            </button>
            <button
              onClick={() => handleBulkAction('delete')}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              Delete Data ({selectedServices.size})
            </button>
          </div>
        )}
      </div>
      
      {services.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <p className="text-gray-600 mb-4">No connected services yet</p>
          <p className="text-sm text-gray-500">
            Services will appear here as you browse the web with the Klarity extension
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {services.map((service) => (
            <div key={service.id} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-start">
                <input
                  type="checkbox"
                  checked={selectedServices.has(service.id)}
                  onChange={() => toggleService(service.id)}
                  className="mt-1 mr-4"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-semibold">{service.serviceName}</h3>
                  <p className="text-gray-600">{service.domain}</p>
                  
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Privacy Actions</p>
                    <div className="mt-2 space-y-2">
                      {service.privacyActions.map((action) => (
                        <div key={action.id} className="flex items-center justify-between">
                          <span className="text-sm capitalize">{action.type.replace('_', ' ')}</span>
                          <span className={`px-2 py-1 text-xs rounded ${
                            action.status === 'completed' ? 'bg-green-100 text-green-800' :
                            action.status === 'failed' ? 'bg-red-100 text-red-800' :
                            action.status === 'manual_required' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {action.status.replace('_', ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
