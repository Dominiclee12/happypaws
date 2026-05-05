import { Outlet } from "react-router-dom";
import MenuBar from "./MenuBar";
import Footer from "./Footer";
import { Container } from "react-bootstrap";

function MainLayout() {
	return (
		<>
			<MenuBar />

			<Container className="my-4">
				<Outlet />
			</Container>

			<Footer />
		</>
	);
}

export default MainLayout;
