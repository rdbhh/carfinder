import CarManager from "../components/CarManager";
import { getModels } from "../services/api";

function Admin() {
  return (
    <CarManager
      title="Admin"
      subtitle="Add, edit and remove any car, including the ones sellers posted"
      loadCars={() => getModels({ sort: "newest" })}
      canAddBrands
    />
  );
}

export default Admin;
