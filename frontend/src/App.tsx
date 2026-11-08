import { lazy, Suspense, useState } from "react";
import BookingPage from "./components/BookingPage";
import ContactPage from "./components/ContactPage";
import GalleryPage from "./components/GalleryPage";
import LandingPage from "./components/LandingPage";
import Layout from "./components/Layout";
import RoomsPage from "./components/RoomsPage";
import { getRoomById } from "./data/rooms";
import type { ViewType } from "./types";

const HotelScene = lazy(() => import("./components/HotelScene"));
const RoomScene = lazy(() => import("./components/RoomScene"));

type RoomReturnView = "hotel" | "rooms";

function App() {
  const [view, setView] = useState<ViewType>("landing");
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [roomReturnView, setRoomReturnView] =
    useState<RoomReturnView>("rooms");

  const selectedRoom = getRoomById(selectedRoomId);

  const navigate = (nextView: ViewType) => {
    if (nextView !== "booking" && nextView !== "room") {
      setSelectedRoomId(null);
    }
    setView(nextView);
  };

  const bookRoom = (roomId: string) => {
    setSelectedRoomId(roomId);
    setView("booking");
  };

  const viewRoom = (roomId: string, returnView: RoomReturnView) => {
    setSelectedRoomId(roomId);
    setRoomReturnView(returnView);
    setView("room");
  };

  if (view === "hotel") {
    return (
      <Suspense
        fallback={
          <div className="hotel-loading" role="status">
            Ładowanie sceny 3D…
          </div>
        }
      >
        <HotelScene
          onBack={() => navigate("landing")}
          onBook={bookRoom}
          onViewRoom={(roomId) => viewRoom(roomId, "hotel")}
        />
      </Suspense>
    );
  }

  if (view === "room" && selectedRoom) {
    return (
      <Suspense
        fallback={
          <div className="hotel-loading" role="status">
            Ładowanie wizualizacji pokoju…
          </div>
        }
      >
        <RoomScene
          room={selectedRoom}
          backLabel={
            roomReturnView === "hotel" ? "Wróć do hotelu 3D" : "Wróć do pokoi"
          }
          onBack={() => navigate(roomReturnView)}
          onBook={bookRoom}
        />
      </Suspense>
    );
  }

  const displayView: ViewType = view === "room" ? "rooms" : view;

  return (
    <Layout view={displayView} onNavigate={navigate}>
      {displayView === "landing" && (
        <LandingPage
          onEnter={() => navigate("hotel")}
          onRooms={() => navigate("rooms")}
          onGallery={() => navigate("gallery")}
          onContact={() => navigate("contact")}
          onBooking={() => navigate("booking")}
        />
      )}

      {displayView === "rooms" && (
        <RoomsPage
          onBook={bookRoom}
          onNavigate={navigate}
          onViewRoom={(roomId) => viewRoom(roomId, "rooms")}
        />
      )}

      {displayView === "gallery" && <GalleryPage />}

      {displayView === "contact" && <ContactPage />}

      {displayView === "booking" && (
        <BookingPage selectedRoomId={selectedRoomId} onNavigate={navigate} />
      )}
    </Layout>
  );
}

export default App;
