db = db.getSiblingDB('business_db');

db.createUser({
  user: 'read_user',
  pwd: 'readonlypassword',
  roles: [
    { role: 'read', db: 'business_db' }
  ]
});

db.createCollection('properties');
db.createCollection('resources');
db.createCollection('documents');

db.properties.insertMany([
  { id: "P001", name: "Property A", city: "Bogotá", status: "Active" },
  { id: "P002", name: "Property B", city: "Medellín", status: "Active" },
  { id: "P003", name: "Property C", city: "Cali", status: "Inactive" }
]);

db.resources.insertMany([
  { _id: "R001", name: "Resource 1", propertyId: "P001", status: "Available" },
  { _id: "R002", name: "Resource 2", propertyId: "P001", status: "Available" },
  { _id: "R003", name: "Resource 3", propertyId: "P002", status: "In Use" },
  { _id: "R004", name: "Resource 4", propertyId: "P002", status: "Available" },
  { _id: "R005", name: "Resource 5", propertyId: "P001", status: "In Use" }
]);

db.documents.insertMany([
  { _id: "D001", propertyId: "P001", type: "Lease", status: "Active" },
  { _id: "D002", propertyId: "P002", type: "Contract", status: "Active" }
]);

db.createCollection('maintenance_tickets');
db.maintenance_tickets.insertMany([
  { _id: "T001", propertyId: "P001", issue: "Fuga de agua", priority: "High", status: "Open" },
  { _id: "T002", propertyId: "P001", issue: "Pintura fachada", priority: "Low", status: "In Progress" },
  { _id: "T003", propertyId: "P002", issue: "Fallo eléctrico", priority: "High", status: "Open" },
  { _id: "T004", propertyId: "P003", issue: "Cambio cerradura", priority: "Medium", status: "Closed" }
]);
