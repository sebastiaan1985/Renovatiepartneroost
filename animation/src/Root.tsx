import { Composition } from "remotion";
import { Gevel } from "./Gevel";
import { Project, projectDuration } from "./Project";
import { LijmFilm, lijmDuration } from "./LijmFilm";

export const Root = () => (
  <>
    {/* Staand formaat voor het gevelblok op de homepage (4:5) */}
    <Composition id="Gevel" component={Gevel} durationInFrames={300} fps={30} width={1080} height={1350} />
    {/* Vierkant formaat: past in het gevelblok op desktop */}
    <Composition id="GevelVierkant" component={Gevel} durationInFrames={300} fps={30} width={1080} height={1080} />
    {/* Projectfilm lijmwerk bedrijfshal: liggend (website/YouTube) en staand (Instagram/Facebook reels) */}
    <Composition id="ProjectFilm" component={Project} durationInFrames={projectDuration} fps={30} width={1920} height={1080} />
    <Composition id="ProjectFilmStaand" component={Project} durationInFrames={projectDuration} fps={30} width={1080} height={1920} />
    {/* Film "Lijmwerk in actie" (timelapse) */}
    <Composition id="LijmFilm" component={LijmFilm} durationInFrames={lijmDuration} fps={30} width={1920} height={1080} />
    <Composition id="LijmFilmStaand" component={LijmFilm} durationInFrames={lijmDuration} fps={30} width={1080} height={1920} />
  </>
);
