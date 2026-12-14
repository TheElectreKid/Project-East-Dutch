Implementation To-Do-List:
    - Assets:
        - More sprite work
        - Consider dynamic backgrouds that base itself on distance on locations

    - Gameplay
        - consider adding a quick-save functionality?? Add a submenu to save that state and maybe a proper main menu
        - write separate logic for the resupply shop??

        - IMPORTANT: Streamline events management and simulation into its own file/s, instead of bundling everything into voyage.js
        - consider adding unique encounters such as random locations that have different mechanics and consequences
        - conisder adding the hunting minigame from oregon trail too? paired with the unique encounters like stopping by an island to 
          hunt animals

    - Departure Screen
        - Add a sub-menu called Manage Crew

    - Ship Builder Menu
        - Sprite work for the ships
        - Add a repair option for ships in ship builder?

    - Shop Menu:
        - During display of either list, there may be cases where there are so many items, it might overflow out of the render
          think of a solution to fix that.

    - Tavern Menu
        - The pool runs out easily, maybe consider a refresh button or an automatic refresh when the whole list is used up.

    - write preperation form and logic
        - Write the menus and its submenus, dont store state as global. Keep it local inside logic
        - Use the main files outside the screens folder
        - Leave space for the sprites and 


    - Game loop for the journey state 

    - Designing the textures for the game

    - Audit GUI Components THOROUGHLY

    - Lastly, consider switching to RayJS ( Can't lmao, a full refactor is required. )

    DONE:
    - /Finish the commission menu, and get to writing the voyage.form.js and voyage.logic.js
    - /IMPORTANT: Make a dev testing mode
    - /Make texture for the title atlas 
    - /add passenger numbers and cargo numbers inside commission data
    - /passenger slots and cargo slots must be considered must be checked before departing! Depart is denied until ship is changed
        ex: check if available cargo slots from ship can fit the cargo demanded from the commission.
    - /do player checks before you can open commissions menu (lmao, imagine going on a voyage without a ship)
    - /full commission display or add a review skin for the whole commission
    - /Deal with the ship logic, regarding currentShip tracking 
    - /Deal with the fact that changing ships changes the crew size, add a reserve 
    - /Once you are done with that, what are you gonna do about when you switch ships.
    - /Display name instead of slot in the save select (Optional for the time being)
    - /Handle delete when the slot is empty
    - /Implement internal resolution and resize the window so it fits a bigger screen (done sort of?)
    - /Write texture loading and rendering
    - /Draw textures for the game

    - Deal with keyboard typing for the inputHandler
        // Mostly done!
        Edge Case: input text box goes beyond said box
             Additional: Even though the display doesn't go beyond, it still goes beyond internally in the textBuffer. I can't
             truncate it of course, I might need textBuffer for somewhere else


When the game starts, you start out with 10000C 

You need to buy Supplies, Hire your Crew, Plan your route. 

You start with a small ship, which you can either buy or upgrade to a medium then to large ship. 
(We will change names later lmao, maybe Schooner, Frigates, etc..)


Supplies:
- Food (in kgs)
- Water (in gallons)
- Rope (in meters)
- Wood (in kgs)
- Canvas (in sq-meters)

Possible example for an object-literal that holds supplies:
const supplies = {
    food: 0,
    water: 0,
    rope: 0,
    wood: 0,
    canvas: 0
}

Possible example for Crew:
const crewMember = {
    id: 1,
    name: "Marcus",
    wage: 5,
    health: 100,
    morale: 100,
}
Note: we might have to store more of these inside a JSON file for the hire selection. Or we could make a code that creates
a list where stats of each crewmen is randomly determined. But nothing too crazy like 10 Health and 100 Morale.



As for route, we can determine it with factors that determine: 
    - Weather 
    - Distance
    - Possible Re-supply Locations
    - Piracy Risk, which can impact profit

Possible example for Route:
const routeA = {
    stormFrequency: 0.10,
    supplyFrequency: 0.05,
    piracyRisk: 0.00,
}

Also the most important mechanic, diseases. Different mechanics too, on how it deals with people and how you deal with it.
- Scurvy
- Typhus
- Yellow Fever
- Dysentery
- Smallpox


By the end of the journey. The player is then rewarded with an x amount of Cs which can range from 500-1400C depending
on what was being delivered. (We could implement some sort of commission selection)



