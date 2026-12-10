from tools.tavily_tool import tavily_search
from tools.flight_tool import search_flights
from backend import run_travel_agent


#res = tavily_search("best hotels in Argentina")

#print(res)

#res = search_flights("plan a 7 days japan trip from Buenos Aires")
#print(res)

user_input = input("Enter your travel query: ")

response = run_travel_agent(user_input=user_input, thread_id="test_user")

print("\n FINAL RESPONSE: \n")
print(response["answer"])