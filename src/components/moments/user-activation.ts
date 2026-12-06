// Whether the person has touched or clicked the page yet: browsers only allow sound and
// vibration after that. Feature 35 (sound and haptics). Owner: stream 4 (moments, sharing
// and offline).

interface UserActivation {
  hasBeenActive: boolean;
}

/** True once the page has been touched; true as well on browsers that cannot tell. */
export function hasTouchedPage(): boolean {
  const activation = (navigator as Navigator & { userActivation?: UserActivation }).userActivation;
  return activation?.hasBeenActive ?? true;
}
