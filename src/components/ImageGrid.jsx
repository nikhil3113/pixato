/* eslint-disable react/prop-types */
import ImageCard from "./ImageCard";

const ImageGrid = ({ photos, className = "" }) => (
  <div className={`columns-2 gap-4 sm:columns-3 lg:columns-4 xl:gap-5 ${className}`}>
    {photos.map((image, index) => (
      <ImageCard key={image.id} image={image} index={index} />
    ))}
  </div>
);

export default ImageGrid;
