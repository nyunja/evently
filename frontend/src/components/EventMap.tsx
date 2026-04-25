import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Navigation } from 'lucide-react';
import { Event } from '../context/EventContext';

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
import iconRetina from 'leaflet/dist/images/marker-icon-2x.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconRetinaUrl: iconRetina,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  tooltipAnchor: [16, -28],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface EventMapProps {
  events: Event[];
}

// Component to handle map center changes
const MapUpdater: React.FC<{ events: Event[] }> = ({ events }) => {
  const map = useMap();

  useEffect(() => {
    if (events.length > 0) {
      const bounds = L.latLngBounds(
        events
          .filter(e => e.latitude && e.longitude)
          .map(e => [e.latitude!, e.longitude!])
      );
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }
  }, [events, map]);

  return null;
};

const EventMap: React.FC<EventMapProps> = ({ events }) => {
  // Center roughly on US if no events have coordinates
  const defaultCenter: [number, number] = [39.8283, -98.5795];
  const defaultZoom = 4;

  const mapEvents = events.filter(e => e.latitude && e.longitude);

  return (
    <div className="w-full h-[600px] rounded-3xl overflow-hidden shadow-lg border border-gray-100 relative z-0">
      <MapContainer
        center={defaultCenter}
        zoom={defaultZoom}
        className="w-full h-full"
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {mapEvents.map((event) => (
          <Marker 
            key={event.id} 
            position={[event.latitude!, event.longitude!]}
          >
            <Popup className="event-popup">
              <div className="w-64 -m-3">
                <img 
                  src={event.image} 
                  alt={event.title} 
                  className="w-full h-32 object-cover rounded-t-lg"
                />
                <div className="p-4">
                  <h3 className="font-bold text-gray-900 mb-1 line-clamp-1">{event.title}</h3>
                  <p className="text-sm text-emerald-600 font-semibold mb-2">${event.price}</p>
                  
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{event.date}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="w-4 h-4" />
                      <span className="line-clamp-1">{event.venue}</span>
                    </div>
                  </div>
                  
                  <Link 
                    to={`/events/${event.id}`}
                    className="block w-full text-center bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}

        <MapUpdater events={mapEvents} />
      </MapContainer>
    </div>
  );
};

export default EventMap;
