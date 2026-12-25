import CarManager from "../components/CarManager";
import { getMyModels } from "../services/api";

function MyCars() {
  return (
    <CarManager
      title="My cars"
      subtitle="Cars you add here are on the site right away"
      loadCars={getMyModels}
      emptyMessage="You haven't added any cars yet"
    />
  );
}

export default MyCars;
