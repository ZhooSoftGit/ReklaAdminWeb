import { simulateNetworkDelay, generateId, API_BASE_URL } from './api';
import { vendorService } from './vendorService';

const initialVehiclesData = [
    {
      id: 'VEH001', vehicleId: 'VEH-ABC123', vendorId: 'V001', vendorName: 'John Doe',
      vehicleMake: 'Toyota', vehicleModel: 'Camry', vehicleYear: 2022, vehicleColor: 'Silver',
      vehicleRegNo: 'MH12AB1234', chassisNumber: 'CHAS12345', engineNumber: 'ENG12345',
      vehicleType: 'Sedan', fuelType: 'Petrol', seatingCapacity: 5,
      rcCopy: 'rc_camry.pdf', insuranceCopy: 'ins_camry.pdf', pucCertificate: 'puc_camry.pdf',
      carPhotoFront: 'https://images.unsplash.com/photo-1617469737334-a8a257c505b4?w=500&h=300&fit=crop', 
      carPhotoSide: 'https://images.unsplash.com/photo-1617469737334-a8a257c505b4?w=500&h=300&fit=crop', 
      carPhotoRear: 'https://images.unsplash.com/photo-1617469737334-a8a257c505b4?w=500&h=300&fit=crop',
      status: 'Approved', rejectionReason: '',
      comments: [{ author: 'Admin', date: '2025-06-18T14:35:00Z', text: 'Vehicle approved.' }]
    },
    {
      id: 'VEH002', vehicleId: 'VEH-DEF456', vendorId: 'V002', vendorName: 'Jane Smith',
      vehicleMake: 'Honda', vehicleModel: 'Civic', vehicleYear: 2021, vehicleColor: 'Red',
      vehicleRegNo: 'KA01CD5678', chassisNumber: 'CHAS54321', engineNumber: 'ENG54321',
      vehicleType: 'Sedan', fuelType: 'Diesel', seatingCapacity: 5,
      rcCopy: 'rc_civic.pdf', insuranceCopy: 'ins_civic.pdf', pucCertificate: '',
      carPhotoFront: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500&h=300&fit=crop', 
      carPhotoSide: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500&h=300&fit=crop', 
      carPhotoRear: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=500&h=300&fit=crop',
      status: 'Pending', rejectionReason: '',
      comments: [{ author: 'System', date: '2025-06-19T09:05:00Z', text: 'Vehicle registration submitted.' }]
    },
    {
      id: 'VEH003', vehicleId: 'VEH-GHI789', vendorId: 'V003', vendorName: 'Sam Wilson',
      vehicleMake: 'Ford', vehicleModel: 'EcoSport', vehicleYear: 2020, vehicleColor: 'Blue',
      vehicleRegNo: 'DL05EF9012', chassisNumber: 'CHAS67890', engineNumber: 'ENG67890',
      vehicleType: 'SUV', fuelType: 'Petrol', seatingCapacity: 5,
      rcCopy: 'rc_ecosport.pdf', insuranceCopy: '', pucCertificate: 'puc_ecosport.pdf',
      carPhotoFront: null, carPhotoSide: null, carPhotoRear: null,
      status: 'Rejected', rejectionReason: 'Insurance copy is missing.',
      comments: [{ author: 'Admin', date: '2025-06-17T16:05:00Z', text: 'Rejection Reason: Insurance copy is missing.' }]
    },
    {
      id: 'VEH004', vehicleId: 'VEH-JKL012', vendorId: 'V001', vendorName: 'John Doe',
      vehicleMake: 'Hyundai', vehicleModel: 'i20', vehicleYear: 2023, vehicleColor: 'White',
      vehicleRegNo: 'MH14GH3456', chassisNumber: 'CHAS11223', engineNumber: 'ENG11223',
      vehicleType: 'Hatchback', fuelType: 'Petrol', seatingCapacity: 5,
      rcCopy: 'rc_i20.pdf', insuranceCopy: 'ins_i20.pdf', pucCertificate: 'puc_i20.pdf',
      carPhotoFront: 'https://images.unsplash.com/photo-1616422285854-e1d0354b6a4a?w=500&h=300&fit=crop', 
      carPhotoSide: 'https://images.unsplash.com/photo-1616422285854-e1d0354b6a4a?w=500&h=300&fit=crop', 
      carPhotoRear: 'https://images.unsplash.com/photo-1616422285854-e1d0354b6a4a?w=500&h=300&fit=crop',
      status: 'Pending', rejectionReason: '',
      comments: [{ author: 'System', date: '2025-06-20T11:05:00Z', text: 'Vehicle registration submitted.' }]
    },
    {
      id: 'VEH005', vehicleId: 'VEH-MNO345', vendorId: 'V001', vendorName: 'John Doe',
      vehicleMake: 'Maruti', vehicleModel: 'Swift', vehicleYear: 2023, vehicleColor: 'Red',
      vehicleRegNo: 'MH12PQ7890', chassisNumber: 'CHAS44556', engineNumber: 'ENG44556',
      vehicleType: 'Hatchback', fuelType: 'Petrol', seatingCapacity: 5,
      rcCopy: 'rc_swift.pdf', insuranceCopy: 'ins_swift.pdf', pucCertificate: 'puc_swift.pdf',
      carPhotoFront: 'https://images.unsplash.com/photo-1623033432989-32458569e42a?w=500&h=300&fit=crop', 
      carPhotoSide: 'https://images.unsplash.com/photo-1623033432989-32458569e42a?w=500&h=300&fit=crop', 
      carPhotoRear: 'https://images.unsplash.com/photo-1623033432989-32458569e42a?w=500&h=300&fit=crop',
      status: 'Approved', rejectionReason: '',
      comments: [{ author: 'System', date: '2025-06-21T11:05:00Z', text: 'Vehicle registration submitted and approved.' }]
    },
    { id: 'VEH006', vehicleId: 'VEH-PQR678', vendorId: 'V004', vendorName: 'Vendor Alpha', vehicleMake: 'Tata', vehicleModel: 'Nexon', vehicleRegNo: 'TN01AB1111', status: 'Approved' },
    { id: 'VEH007', vehicleId: 'VEH-STU901', vendorId: 'V005', vendorName: 'Vendor Bravo', vehicleMake: 'Kia', vehicleModel: 'Seltos', vehicleRegNo: 'AP02CD2222', status: 'Pending' },
    { id: 'VEH008', vehicleId: 'VEH-VWX234', vendorId: 'V006', vendorName: 'Vendor Charlie', vehicleMake: 'MG', vehicleModel: 'Hector', vehicleRegNo: 'KL03EF3333', status: 'Approved' },
    { id: 'VEH009', vehicleId: 'VEH-YZA567', vendorId: 'V007', vendorName: 'Vendor Delta', vehicleMake: 'Skoda', vehicleModel: 'Kushaq', vehicleRegNo: 'GJ04GH4444', status: 'Rejected', rejectionReason: 'PUC expired' },
    { id: 'VEH010', vehicleId: 'VEH-BCD890', vendorId: 'V008', vendorName: 'Vendor Echo', vehicleMake: 'Volkswagen', vehicleModel: 'Taigun', vehicleRegNo: 'RJ05IJ5555', status: 'Pending' },
    { id: 'VEH011', vehicleId: 'VEH-EFG123', vendorId: 'V009', vendorName: 'Vendor Foxtrot', vehicleMake: 'Nissan', vehicleModel: 'Magnite', vehicleRegNo: 'UP06KL6666', status: 'Approved' },
    { id: 'VEH012', vehicleId: 'VEH-HIJ456', vendorId: 'V010', vendorName: 'Vendor Golf', vehicleMake: 'Renault', vehicleModel: 'Kiger', vehicleRegNo: 'MP07MN7777', status: 'Pending' },
    { id: 'VEH013', vehicleId: 'VEH-KLM789', vendorId: 'V011', vendorName: 'Vendor Hotel', vehicleMake: 'Mahindra', vehicleModel: 'XUV700', vehicleRegNo: 'WB08OP8888', status: 'Approved' },
    { id: 'VEH014', vehicleId: 'VEH-NOP012', vendorId: 'V012', vendorName: 'Vendor India', vehicleMake: 'Jeep', vehicleModel: 'Compass', vehicleRegNo: 'BR09QR9999', status: 'Pending' },
    { id: 'VEH015', vehicleId: 'VEH-QRS345', vendorId: 'V004', vendorName: 'Vendor Alpha', vehicleMake: 'Citroen', vehicleModel: 'C3', vehicleRegNo: 'CH10ST0000', status: 'Approved' },
];

let vehiclesDB = [...initialVehiclesData];

const getHydratedVehicles = async (vehicleList) => {
    const vendors = await vendorService.getAll();
    const vendorMap = new Map(vendors.map(v => [v.id, v]));

    return vehicleList.map(vehicle => {
        const vendor = vendorMap.get(vehicle.vendorId);
        return {
            ...vehicle,
            vendorName: vendor ? vendor.fullName : 'N/A',
            vendorPhoneNumber: vendor ? vendor.phoneNumber : 'N/A',
        };
    });
};


export const vehicleService = {
  async getAll() {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/vehicles - Fetching all vehicles`);
    return getHydratedVehicles(vehiclesDB);
  },
  async getPaginated({ page = 1, limit = 10, filter = {} }) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/vehicles - Fetching page ${page} with limit ${limit} and filter`, filter);
    
    const hydratedVehicles = await getHydratedVehicles(vehiclesDB);

    let filteredDB = hydratedVehicles;
    if (filter.status && filter.status !== 'all') {
      filteredDB = filteredDB.filter(v => v.status.toLowerCase() === filter.status);
    }
    
    if (filter.searchTerm && filter.searchType === 'phoneNumber') {
      filteredDB = filteredDB.filter(v => v.vendorPhoneNumber && v.vendorPhoneNumber.includes(filter.searchTerm));
    }
    
    const start = (page - 1) * limit;
    const end = start + limit;
    const paginatedData = filteredDB.slice(start, end);
    
    return {
      data: paginatedData,
      total: filteredDB.length,
      hasMore: end < filteredDB.length,
    };
  },
  async getById(id) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/vehicles/${id} - Fetching vehicle by ID`);
    const vehicle = vehiclesDB.find(v => v.id === id);
    if (!vehicle) throw new Error('Vehicle not found');
    const [hydratedVehicle] = await getHydratedVehicles([vehicle]);
    return hydratedVehicle;
  },
  async getByVendorId(vendorId) {
    await simulateNetworkDelay();
    console.log(`GET ${API_BASE_URL}/vendors/${vendorId}/vehicles - Fetching vehicles for vendor`);
    const vendorVehicles = vehiclesDB.filter(v => v.vendorId === vendorId);
    return getHydratedVehicles(vendorVehicles);
  },
  async create(vehicleData) {
    await simulateNetworkDelay();
    const newVehicle = {
      ...vehicleData,
      id: generateId('VEH'),
      vehicleId: generateId('VEH-'),
      status: 'Pending',
      rejectionReason: '',
      comments: [{ author: 'System', date: new Date().toISOString(), text: 'Vehicle registration submitted.' }]
    };
    vehiclesDB.push(newVehicle);
    console.log(`POST ${API_BASE_URL}/vehicles - Created vehicle:`, newVehicle);
    return { ...newVehicle };
  },
  async update(id, updatedData) {
    await simulateNetworkDelay();
    const index = vehiclesDB.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vehicle not found for update');
    vehiclesDB[index] = { ...vehiclesDB[index], ...updatedData };
    console.log(`PUT ${API_BASE_URL}/vehicles/${id} - Updated vehicle:`, vehiclesDB[index]);
    return { ...vehiclesDB[index] };
  },
  async delete(id) {
    await simulateNetworkDelay();
    const initialLength = vehiclesDB.length;
    vehiclesDB = vehiclesDB.filter(v => v.id !== id);
    if (vehiclesDB.length === initialLength) throw new Error('Vehicle not found for deletion');
    console.log(`DELETE ${API_BASE_URL}/vehicles/${id} - Deleted vehicle`);
    return { message: 'Vehicle deleted successfully' };
  },
  async updateStatus(id, status, rejectionReason = '') {
    await simulateNetworkDelay();
    const index = vehiclesDB.findIndex(v => v.id === id);
    if (index === -1) throw new Error('Vehicle not found for status update');
    
    vehiclesDB[index].status = status;
    vehiclesDB[index].rejectionReason = status === 'Rejected' ? rejectionReason : '';

    const commentText = status === 'Approved' 
      ? 'Vehicle has been approved.' 
      : `Rejection Reason: ${rejectionReason}`;

    if (status === 'Rejected' && rejectionReason) {
      this.addComment(id, commentText);
    } else if (status === 'Approved') {
      this.addComment(id, commentText);
    }
    
    console.log(`PATCH ${API_BASE_URL}/vehicles/${id}/status - Updated status to ${status}`);
    return { ...vehiclesDB[index] };
  },
  async addComment(vehicleId, commentText) {
    await simulateNetworkDelay();
    const index = vehiclesDB.findIndex(v => v.id === vehicleId);
    if (index === -1) throw new Error('Vehicle not found for adding comment');

    const newComment = {
      author: 'Admin',
      date: new Date().toISOString(),
      text: commentText,
    };

    if (!vehiclesDB[index].comments) {
        vehiclesDB[index].comments = [];
    }
    
    vehiclesDB[index].comments.push(newComment);
    console.log(`POST ${API_BASE_URL}/vehicles/${vehicleId}/comments - Added comment`);
    return { ...vehiclesDB[index] };
  },
};