import { type RouteConfig, index, route, layout} from "@react-router/dev/routes";

export default [
  index("routes/_index.tsx"),           // "/" → redirect to /signup
  route("signup", "routes/auth/signupPage.tsx"),
  route("home", "routes/home.tsx"),

] satisfies RouteConfig;