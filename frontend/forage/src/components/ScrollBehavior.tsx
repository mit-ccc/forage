import { useEffect } from "react";
import { useLocation } from "react-router";

/******************************************
 *
 * ScrollBehavior
 * - Handles scroll restoration on route changes.
 *
 ******************************************/

const ScrollBehavior = function () {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

export { ScrollBehavior };
