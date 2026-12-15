import React from 'react';
import VehicleImageGallery from '../layout/VehicleImageGallery';

const VehicleFactDetail = ({ vehicle }) => {
    if (!vehicle) {
        return <div>No vehicle data available</div>;
    }
    return (
        <div className="bg-[var(--ivory-100)] text-[var(--ink-900)] border border-[var(--line-light)] rounded-lg shadow-sm overflow-hidden">
            {/* Galería de imágenes con miniaturas */}
            <VehicleImageGallery
                mainImage={vehicle.mainImageUrl} 
                imageUrls={vehicle.listImageUrls}
                vehicleName={vehicle.name}
            />
            {/* Información del vehículo */}
            <div className="p-6">
                <h2 className="text-2xl font-bold text-[var(--ink-900)] mb-4">{vehicle.name}</h2>

                <div className="space-y-3">
                    <div className="flex justify-between">
                        <span className="text-[var(--ink-700)] font-medium">Marca:</span>
                        <span className="text-[var(--ink-900)]">{vehicle.brand || 'No especificada'}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-[var(--ink-700)] font-medium">Tipo:</span>
                        <span className="text-[var(--ink-900)]">{vehicle.type}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-[var(--ink-700)] font-medium">Modelo:</span>
                        <span className="text-[var(--ink-900)]">{vehicle.model || 'No especificado'}</span>
                    </div>

                    <div className="flex justify-between">
                        <span className="text-[var(--ink-700)] font-medium">Capacidad:</span>
                        <span className="text-[var(--ink-900)]">{vehicle.capacity || 'No especificada'} personas</span>
                    </div>

                    <div className="border-t pt-3 mt-4">
                        <div className="flex justify-between">
                            <span className="text-[var(--ink-700)] font-medium">Precio por día (IVA incluido):</span>
                            <span className="text-2xl font-bold text-[var(--ink-900)]">${Number(vehicle.pricePerDay ?? vehicle.price ?? 0).toFixed(2)}</span>
                        </div>
                    </div>
                </div>
            </div>
            {/* Características adicionales */}
            <div className="p-6">
                {vehicle.features && vehicle.features.length > 0 && (
                    <div>
                        <h3 className="text-lg font-semibold text-[var(--ink-900)] mb-3">Características</h3>
                        <div className="flex flex-wrap gap-2">
                            {vehicle.features.map((feature, index) => (
                                <span
                                    key={index}
                                    className="px-3 py-1 bg-[var(--ivory-50)] border border-[var(--line-light)] text-[var(--ink-900)] text-sm rounded-full"
                                >
                                    {feature}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );


};

export default VehicleFactDetail;  